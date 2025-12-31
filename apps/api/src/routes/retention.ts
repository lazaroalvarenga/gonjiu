import { Router, Response } from 'express';
import { createServerClient } from '@gonjiu/supabase';
import {
  SendRetentionMessagePayloadSchema,
  type SendRetentionMessageResponse,
} from '@gonjiu/types';
import {
  authenticate,
  requireRole,
  AuthenticatedRequest,
} from '../middleware/auth';
import { sendRetentionEmail } from '../services/email';

const router: Router = Router();

// Simple in-memory rate limiting (in production, use Redis)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

const MAX_EMAILS_PER_DAY = 100;
const RATE_LIMIT_WINDOW = 24 * 60 * 60 * 1000; // 24 hours

function checkRateLimit(adminId: string): {
  allowed: boolean;
  remaining: number;
} {
  const now = Date.now();
  const limit = rateLimitMap.get(adminId);

  if (!limit || now > limit.resetAt) {
    // Reset or initialize
    rateLimitMap.set(adminId, { count: 1, resetAt: now + RATE_LIMIT_WINDOW });
    return { allowed: true, remaining: MAX_EMAILS_PER_DAY - 1 };
  }

  if (limit.count >= MAX_EMAILS_PER_DAY) {
    return { allowed: false, remaining: 0 };
  }

  limit.count++;
  return { allowed: true, remaining: MAX_EMAILS_PER_DAY - limit.count };
}

// Send retention message to absent students
router.post(
  '/send-message',
  authenticate,
  requireRole('admin'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      // Validate payload
      if (!req.body) {
        res.status(400).json({ error: 'Request body is required' });
        return;
      }

      console.log('Request body:', JSON.stringify(req.body, null, 2));
      console.log('Schema available:', !!SendRetentionMessagePayloadSchema);

      const payload = SendRetentionMessagePayloadSchema.parse(req.body);

      // Rate limiting
      const rateLimit = checkRateLimit(req.user!.id);
      if (!rateLimit.allowed) {
        res.status(429).json({
          error: 'Rate limit exceeded. Maximum 100 emails per day.',
          remaining: 0,
        });
        return;
      }

      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);
      const adminId = req.user!.id;

      // Get admin's company
      const { data: adminProfile } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', adminId)
        .single();

      if (!adminProfile?.company_id) {
        res.status(404).json({ error: 'Company not found' });
        return;
      }

      const companyId = adminProfile.company_id;

      // Get students data
      const { data: students, error: studentsError } = await supabase
        .from('profiles')
        .select('id, full_name, email, company_id')
        .in('id', payload.studentIds)
        .eq('company_id', companyId)
        .eq('role', 'student');

      if (studentsError) {
        console.error('Get students error:', studentsError);
        res.status(500).json({ error: 'Failed to get students' });
        return;
      }

      if (!students || students.length === 0) {
        res.status(404).json({ error: 'No valid students found' });
        return;
      }

      // Verify all students have active subscriptions
      const { data: subscriptions } = await supabase
        .from('subscriptions')
        .select('profile_id, status')
        .in(
          'profile_id',
          students.map((s) => s.id)
        )
        .eq('status', 'active');

      const activeStudentIds = new Set(
        subscriptions?.map((s) => s.profile_id) || []
      );

      // Get last check-in dates for students
      const { data: lastCheckIns } = await supabase
        .from('check_ins')
        .select('profile_id, created_at')
        .in(
          'profile_id',
          students.map((s) => s.id)
        )
        .order('created_at', { ascending: false });

      const lastCheckInByStudent = new Map<string, Date>();
      lastCheckIns?.forEach((checkIn) => {
        const existing = lastCheckInByStudent.get(checkIn.profile_id);
        const checkInDate = new Date(checkIn.created_at);
        if (!existing || checkInDate > existing) {
          lastCheckInByStudent.set(checkIn.profile_id, checkInDate);
        }
      });

      // Get next class occurrence if requested
      let nextClassInfo: {
        name: string;
        date: string;
        time: string;
      } | null = null;

      if (payload.includeNextClass) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayStr = today.toISOString().split('T')[0];

        const { data: nextOccurrence } = await supabase
          .from('class_occurrences')
          .select('*, classes!inner(company_id, name)')
          .eq('classes.company_id', companyId)
          .gte('occurrence_date', todayStr)
          .order('occurrence_date', { ascending: true })
          .order('start_time', { ascending: true })
          .limit(1)
          .single();

        if (nextOccurrence && !(nextOccurrence as any).code) {
          const occurrence = nextOccurrence as any;
          nextClassInfo = {
            name: occurrence.classes?.name || 'Aula',
            date: occurrence.occurrence_date,
            time: occurrence.start_time,
          };
        }
      }

      // Send emails
      const results: SendRetentionMessageResponse = {
        success: true,
        sent: 0,
        failed: 0,
        errors: [],
      };

      for (const student of students) {
        // Skip if no email
        if (!student.email) {
          results.failed++;
          results.errors?.push({
            studentId: student.id,
            email: '',
            error: 'Student has no email address',
          });
          continue;
        }

        // Skip if no active subscription
        if (!activeStudentIds.has(student.id)) {
          results.failed++;
          results.errors?.push({
            studentId: student.id,
            email: student.email,
            error: 'Student has no active subscription',
          });
          continue;
        }

        // Calculate days since last check-in
        const lastCheckIn = lastCheckInByStudent.get(student.id);
        const daysSinceLastCheckIn = lastCheckIn
          ? Math.floor(
              (new Date().getTime() - lastCheckIn.getTime()) /
                (1000 * 60 * 60 * 24)
            )
          : null;

        // Send email
        const emailResult = await sendRetentionEmail(
          student.email,
          student.full_name,
          daysSinceLastCheckIn,
          payload.subject,
          payload.message,
          nextClassInfo
        );

        if (emailResult.success) {
          results.sent++;
        } else {
          results.failed++;
          results.errors?.push({
            studentId: student.id,
            email: student.email,
            error: emailResult.error || 'Unknown error',
          });
        }
      }

      if (results.failed > 0 && results.sent === 0) {
        results.success = false;
      }

      res.json({
        ...results,
        rateLimitRemaining: rateLimit.remaining,
      });
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ error: 'Invalid request', details: error });
        return;
      }
      console.error('Send retention message error:', error);
      res.status(500).json({ error: 'Failed to send retention messages' });
    }
  }
);

export { router as retentionRouter };
