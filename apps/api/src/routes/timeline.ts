import { Router, Response } from 'express';
import { createServerClient } from '@gonjiu/supabase';
import { TimelineResponseSchema, type TimelineEvent } from '@gonjiu/types';
import {
  authenticate,
  AuthenticatedRequest,
} from '../middleware/auth';

const router: Router = Router();

// Helper function to format relative date
function formatRelativeDate(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Hoje';
  if (diffDays === 1) return 'Ontem';
  if (diffDays < 7) return `${diffDays} dias atrás`;
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return weeks === 1 ? '1 semana atrás' : `${weeks} semanas atrás`;
  }
  if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return months === 1 ? '1 mês atrás' : `${months} meses atrás`;
  }
  const years = Math.floor(diffDays / 365);
  return years === 1 ? '1 ano atrás' : `${years} anos atrás`;
}

// Helper function to calculate period start date
function getPeriodStartDate(period: string): Date {
  const now = new Date();
  const start = new Date(now);
  
  switch (period) {
    case 'month':
      start.setMonth(now.getMonth() - 1);
      break;
    case '3months':
      start.setMonth(now.getMonth() - 3);
      break;
    case '6months':
      start.setMonth(now.getMonth() - 6);
      break;
    case 'year':
      start.setFullYear(now.getFullYear() - 1);
      break;
    default: // 'all'
      start.setFullYear(2000); // Far enough back
      break;
  }
  
  return start;
}

// Get unified timeline for a student
router.get(
  '/:profileId',
  authenticate,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { profileId } = req.params;
      const period = (req.query.period as string) || 'all';
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Check permissions
      const { data: studentProfile } = await supabase
        .from('profiles')
        .select('id, company_id, role')
        .eq('id', profileId)
        .single();

      if (!studentProfile) {
        res.status(404).json({ error: 'Student not found' });
        return;
      }

      // Verify access
      if (req.user!.role !== 'admin' && req.user!.id !== profileId) {
        // Check if user is guardian
        if (req.user!.role !== 'guardian') {
          // Check if user is instructor/professor in same company
          if (req.user!.role !== 'professor' || req.user!.company_id !== studentProfile.company_id) {
            res.status(403).json({ error: 'Forbidden' });
            return;
          }
        } else {
          // Guardian: check if they are guardian of this student
          const { data: guardian } = await supabase
            .from('profile_guardians')
            .select('id')
            .eq('guardian_id', req.user!.id)
            .eq('student_id', profileId)
            .single();

          if (!guardian) {
            res.status(403).json({ error: 'Forbidden' });
            return;
          }
        }
      }

      const periodStart = getPeriodStartDate(period);
      const periodStartISO = periodStart.toISOString();

      // Fetch graduations
      const { data: graduations, error: graduationsError } = await supabase
        .from('profile_graduation_history')
        .select(`
          id,
          awarded_at,
          instructor_note,
          graduation_levels (
            id,
            name,
            belt_color
          )
        `)
        .eq('profile_id', profileId)
        .gte('awarded_at', periodStartISO)
        .order('awarded_at', { ascending: false })
        .limit(limit * 2); // Get more to account for other event types

      if (graduationsError) {
        console.error('Get graduations error:', graduationsError);
      }

      // Fetch check-ins
      const { data: checkIns, error: checkInsError } = await supabase
        .from('check_ins')
        .select(`
          id,
          created_at,
          class_occurrences (
            id,
            class_id,
            occurrence_date,
            classes (
              id,
              name
            )
          )
        `)
        .eq('profile_id', profileId)
        .gte('created_at', periodStartISO)
        .order('created_at', { ascending: false })
        .limit(limit * 2);

      if (checkInsError) {
        console.error('Get check-ins error:', checkInsError);
      }

      // Fetch invoices (payment status changes)
      // Get subscriptions for this student first
      const { data: subscriptions } = await supabase
        .from('subscriptions')
        .select('id')
        .eq('profile_id', profileId);

      const subscriptionIds = subscriptions?.map((s) => s.id) || [];

      let invoices: any[] = [];
      if (subscriptionIds.length > 0) {
        const { data: invoicesData, error: invoicesError } = await supabase
          .from('invoices')
          .select('id, status, amount, due_date, paid_at, updated_at')
          .in('subscription_id', subscriptionIds)
          .gte('updated_at', periodStartISO)
          .order('updated_at', { ascending: false })
          .limit(limit * 2);

        if (!invoicesError && invoicesData) {
          invoices = invoicesData;
        }
      }

      // Transform to timeline events
      const events: TimelineEvent[] = [];

      // Add graduations
      graduations?.forEach((grad: any) => {
        const date = new Date(grad.awarded_at);
        events.push({
          id: grad.id,
          type: 'graduation',
          title: `Promovido para ${grad.graduation_levels?.name || 'Nível'}`,
          date: grad.awarded_at,
          relativeDate: formatRelativeDate(date),
          icon: 'trophy',
          metadata: {
            graduation_level_id: grad.graduation_levels?.id,
            graduation_level_name: grad.graduation_levels?.name,
          },
          instructor_note: grad.instructor_note || null,
        });
      });

      // Add check-ins
      checkIns?.forEach((checkIn: any) => {
        const date = new Date(checkIn.created_at);
        const className = checkIn.class_occurrences?.classes?.name || 'Aula';
        events.push({
          id: checkIn.id,
          type: 'check_in',
          title: `Presença confirmada`,
          date: checkIn.created_at,
          relativeDate: formatRelativeDate(date),
          icon: 'checkmark-circle',
          metadata: {
            class_occurrence_id: checkIn.class_occurrences?.id,
            class_name: className,
          },
        });
      });

      // Add payment events (only status changes: paid or overdue)
      invoices?.forEach((invoice: any) => {
        // Only show if status is 'paid' or 'overdue' (significant events)
        if (invoice.status === 'paid' || invoice.status === 'overdue') {
          const date = new Date(invoice.updated_at);
          const amount = (invoice.amount || 0) / 100; // Convert from cents
          const statusText = invoice.status === 'paid' ? 'paga' : 'vencida';
          
          events.push({
            id: `payment-${invoice.id}`,
            type: 'payment',
            title: `Fatura ${statusText}`,
            date: invoice.updated_at,
            relativeDate: formatRelativeDate(date),
            icon: invoice.status === 'paid' ? 'checkmark-circle' : 'alert-circle',
            metadata: {
              invoice_id: invoice.id,
              amount: amount,
              status: invoice.status,
            },
          });
        }
      });

      // Sort all events by date (newest first)
      events.sort((a, b) => {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        return dateB - dateA;
      });

      // Apply pagination
      const total = events.length;
      const paginatedEvents = events.slice(offset, offset + limit);
      const hasMore = offset + limit < total;

      const response = {
        events: paginatedEvents,
        total,
        limit,
        offset,
        hasMore,
      };

      // Validate response
      const validated = TimelineResponseSchema.parse(response);
      res.json(validated);
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(500).json({ error: 'Invalid timeline response format' });
        return;
      }
      console.error('Get timeline error:', error);
      res.status(500).json({ error: 'Failed to get timeline' });
    }
  }
);

export { router as timelineRouter };

