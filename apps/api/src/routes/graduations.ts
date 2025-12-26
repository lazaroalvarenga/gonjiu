import { Router, Response } from 'express';
import { createServerClient } from '@gonjiu/supabase';
import {
  PromoteStudentSchema,
  GraduationLevelSchema,
  type GraduationLevel,
} from '@gonjiu/types';
import {
  authenticate,
  requireRole,
  AuthenticatedRequest,
} from '../middleware/auth';

const router: Router = Router();

// Helper function to calculate age from birth date
function calculateAge(birthDate: Date | string | null): number | null {
  if (!birthDate) return null;
  const birth = typeof birthDate === 'string' ? new Date(birthDate) : birthDate;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

// Helper function to calculate months between two dates
function calculateMonthsBetween(date1: Date, date2: Date): number {
  const years = date2.getFullYear() - date1.getFullYear();
  const months = date2.getMonth() - date1.getMonth();
  return years * 12 + months;
}

// Get available graduations for a student (filtered by age)
router.get(
  '/',
  authenticate,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const profileId = (req.query.profileId as string) || req.user!.id;
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Get student profile to determine age and company
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, company_id, birth_date, role')
        .eq('id', profileId)
        .single();

      if (profileError || !profile) {
        res.status(404).json({ error: 'Profile not found' });
        return;
      }

      const profileData = profile as unknown as {
        id: string;
        company_id: string;
        birth_date: string | null;
        role: string;
      };

      // Only students can have graduations
      if (profileData.role !== 'student') {
        res.status(400).json({ error: 'Only students can have graduations' });
        return;
      }

      // Check permissions: admin can view any student, others only their own
      if (
        req.user!.role !== 'admin' &&
        req.user!.id !== profileId &&
        req.user!.company_id !== profileData.company_id
      ) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }

      // Calculate student age
      const studentAge = calculateAge(profileData.birth_date);
      const ageCategory =
        studentAge !== null && studentAge <= 15 ? 'child' : 'adult';

      // Get all graduations for the company
      const { data: graduations, error: graduationsError } = await supabase
        .from('graduation_levels')
        .select('*')
        .eq('company_id', profileData.company_id)
        .eq('sport_type', 'bjj')
        .order('order_index', { ascending: true });

      if (graduationsError) {
        console.error('Get graduations error:', graduationsError);
        res.status(500).json({ error: 'Failed to get graduations' });
        return;
      }

      // Filter graduations by age category and validate age constraints
      const availableGraduations = graduations
        ? graduations.filter((grad: any) => {
            // Must match age category
            if (grad.age_category !== ageCategory) {
              return false;
            }

            // Check min_age if student has age
            if (studentAge !== null && grad.min_age !== null) {
              if (studentAge < grad.min_age) {
                return false;
              }
            }

            // Check max_age if student has age (for child system)
            if (studentAge !== null && grad.max_age !== null) {
              if (studentAge > grad.max_age) {
                return false;
              }
            }

            return true;
          })
        : [];

      res.json(availableGraduations);
    } catch (error) {
      console.error('Get graduations error:', error);
      res.status(500).json({ error: 'Failed to get graduations' });
    }
  }
);

// Get graduation history for a student
router.get(
  '/history/:profileId',
  authenticate,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { profileId } = req.params;
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Get student profile to check company
      const { data: studentProfile, error: studentProfileError } =
        await supabase
          .from('profiles')
          .select('company_id')
          .eq('id', profileId)
          .single();

      const studentProfileData = studentProfile as unknown as {
        company_id: string;
      } | null;

      // Check permissions: admin can view any student in their company, others only their own
      if (
        req.user!.role !== 'admin' &&
        req.user!.id !== profileId &&
        (studentProfileError ||
          !studentProfileData ||
          studentProfileData.company_id !== req.user!.company_id)
      ) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }

      const { data: history, error } = await supabase
        .from('profile_graduation_history')
        .select(
          `
          *,
          graduation_levels (*)
        `
        )
        .eq('profile_id', profileId)
        .order('awarded_at', { ascending: false });

      if (error) {
        console.error('Get graduation history error:', error);
        res.status(500).json({ error: 'Failed to get graduation history' });
        return;
      }

      res.json(history);
    } catch (error) {
      console.error('Get graduation history error:', error);
      res.status(500).json({ error: 'Failed to get graduation history' });
    }
  }
);

// Promote a student to a new graduation level
router.post(
  '/promote',
  authenticate,
  requireRole('admin', 'professor'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const payload = PromoteStudentSchema.parse(req.body);
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Get student profile
      const { data: student, error: studentError } = await supabase
        .from('profiles')
        .select('id, company_id, birth_date, role')
        .eq('id', payload.profile_id)
        .single();

      if (studentError || !student) {
        res.status(404).json({ error: 'Student not found' });
        return;
      }

      const studentData = student as unknown as {
        id: string;
        company_id: string;
        birth_date: string | null;
        role: string;
      };

      // Verify student is in the same company as admin
      if (studentData.company_id !== req.user!.company_id) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }

      // Only students can be promoted
      if (studentData.role !== 'student') {
        res.status(400).json({ error: 'Only students can be promoted' });
        return;
      }

      // Get graduation level
      const { data: graduationLevel, error: graduationError } = await supabase
        .from('graduation_levels')
        .select('*')
        .eq('id', payload.graduation_level_id)
        .single();

      // Type assertion for new fields (until Supabase types are regenerated)
      const gradLevel = graduationLevel as any as GraduationLevel & {
        age_category?: 'child' | 'adult';
        min_age?: number | null;
        max_age?: number | null;
        min_time_months?: number | null;
      };

      if (graduationError || !graduationLevel || !gradLevel) {
        res.status(404).json({ error: 'Graduation level not found' });
        return;
      }

      // Verify graduation level is from the same company
      if (gradLevel.company_id !== req.user!.company_id) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }

      // Calculate student age
      const studentAge = calculateAge(studentData.birth_date);

      // Validate age constraints
      if (studentAge !== null) {
        // Check age category matches
        const expectedAgeCategory = studentAge <= 15 ? 'child' : 'adult';
        if (
          gradLevel.age_category &&
          gradLevel.age_category !== expectedAgeCategory
        ) {
          res.status(400).json({
            error: `Esta graduação é apenas para o sistema ${
              gradLevel.age_category === 'child' ? 'infantil' : 'adulto'
            }`,
          });
          return;
        }

        // Check min_age
        if (
          gradLevel.min_age !== null &&
          gradLevel.min_age !== undefined &&
          studentAge < gradLevel.min_age
        ) {
          res.status(400).json({
            error: `Idade mínima para ${gradLevel.name} é ${gradLevel.min_age} anos`,
          });
          return;
        }

        // Check max_age (for child system)
        if (
          gradLevel.max_age !== null &&
          gradLevel.max_age !== undefined &&
          studentAge > gradLevel.max_age
        ) {
          res.status(400).json({
            error: `${gradLevel.name} é apenas para até ${gradLevel.max_age} anos. O aluno deve migrar para o sistema adulto.`,
          });
          return;
        }
      }

      // Get last graduation to validate time constraint
      const { data: lastGraduation, error: lastGraduationError } =
        await supabase
          .from('profile_graduation_history')
          .select('*, graduation_levels(*)')
          .eq('profile_id', payload.profile_id)
          .order('awarded_at', { ascending: false })
          .limit(1)
          .maybeSingle();

      if (lastGraduationError) {
        console.error('Get last graduation error:', lastGraduationError);
        res.status(500).json({ error: 'Failed to validate promotion' });
        return;
      }

      const lastGraduationData = lastGraduation as unknown as {
        awarded_at: string;
      } | null;

      // Validate minimum time constraint if applicable
      if (
        gradLevel.min_time_months !== null &&
        gradLevel.min_time_months !== undefined &&
        lastGraduationData
      ) {
        const lastGraduationDate = new Date(lastGraduationData.awarded_at);
        const monthsSince = calculateMonthsBetween(
          lastGraduationDate,
          new Date()
        );

        if (monthsSince < gradLevel.min_time_months) {
          res.status(400).json({
            error: `Tempo mínimo de ${gradLevel.min_time_months} meses necessário desde a última graduação`,
          });
          return;
        }
      }

      // Create graduation history record
      // Support both instructor_note (new) and notes (legacy) for backward compatibility
      const payloadWithNote = payload as any;
      const noteValue =
        payloadWithNote.instructor_note || payloadWithNote.notes || null;
      if (noteValue && noteValue.length > 140) {
        res.status(400).json({
          error: 'Nota do instrutor deve ter no máximo 140 caracteres',
        });
        return;
      }

      const insertPayload: any = {
        profile_id: payload.profile_id,
        graduation_level_id: payload.graduation_level_id,
        awarded_by: req.user!.id,
      };

      if (noteValue) {
        insertPayload.instructor_note = noteValue;
      }

      const { data: graduationHistory, error: insertError } = await supabase
        .from('profile_graduation_history')
        .insert(insertPayload)
        .select()
        .single();

      if (insertError) {
        console.error('Promote student error:', insertError);
        res.status(500).json({ error: 'Failed to promote student' });
        return;
      }

      // Get full graduation level details
      const { data: fullGraduationLevel } = await supabase
        .from('graduation_levels')
        .select('*')
        .eq('id', payload.graduation_level_id)
        .single();

      res.json({
        success: true,
        graduation_history: graduationHistory,
        graduation_level: fullGraduationLevel,
      });
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ error: 'Invalid request', details: error });
        return;
      }
      console.error('Promote student error:', error);
      res.status(500).json({ error: 'Failed to promote student' });
    }
  }
);

export { router as graduationsRouter };
