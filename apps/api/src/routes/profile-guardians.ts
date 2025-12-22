import { Router, Response } from 'express';
import { createServerClient } from '@gonjiu/supabase';
import { z } from 'zod';
import {
  authenticate,
  requireRole,
  AuthenticatedRequest,
} from '../middleware/auth';

const router: Router = Router();

// Schema for creating guardian-student link
const CreateProfileGuardianSchema = z.object({
  guardian_id: z.string().uuid(),
  student_id: z.string().uuid(),
});

type CreateProfileGuardian = z.infer<typeof CreateProfileGuardianSchema>;

// Get all guardian-student relationships (with filters)
router.get(
  '/',
  authenticate,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const guardianId = req.query.guardianId as string | undefined;
      const studentId = req.query.studentId as string | undefined;
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      let query = supabase.from('profile_guardians').select('*');

      // Apply filters based on user role
      if (req.user!.role === 'guardian') {
        // Guardians can only see their own relationships
        query = query.eq('guardian_id', req.user!.id);
      } else if (req.user!.role === 'student') {
        // Students can only see relationships where they are the student
        query = query.eq('student_id', req.user!.id);
      }
      // Note: For admin, we'll filter by company_id after fetching

      // Additional filters
      if (guardianId) {
        query = query.eq('guardian_id', guardianId);
      }

      if (studentId) {
        query = query.eq('student_id', studentId);
      }

      const { data: relationships, error } = await query;

      if (error) {
        console.error('Get profile guardians error:', error);
        res
          .status(500)
          .json({ error: 'Failed to get guardian-student relationships' });
        return;
      }

      // For admin, filter by company_id
      if (
        req.user!.role === 'admin' &&
        relationships &&
        relationships.length > 0
      ) {
        const allProfileIds = [
          ...new Set([
            ...relationships.map((r) => r.guardian_id),
            ...relationships.map((r) => r.student_id),
          ]),
        ];

        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, company_id')
          .in('id', allProfileIds);

        if (profiles) {
          const validProfileIds = new Set(
            profiles
              .filter((p) => p.company_id === req.user!.company_id)
              .map((p) => p.id)
          );
          const filteredRelationships = relationships.filter(
            (r) =>
              validProfileIds.has(r.guardian_id) &&
              validProfileIds.has(r.student_id)
          );
          res.json(filteredRelationships);
          return;
        }
      }

      res.json(relationships || []);
    } catch (error) {
      console.error('Get profile guardians error:', error);
      res
        .status(500)
        .json({ error: 'Failed to get guardian-student relationships' });
    }
  }
);

// Get single guardian-student relationship
router.get(
  '/:id',
  authenticate,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      const { data: relationship, error } = await supabase
        .from('profile_guardians')
        .select('*')
        .eq('id', id)
        .single();

      if (error || !relationship) {
        res
          .status(404)
          .json({ error: 'Guardian-student relationship not found' });
        return;
      }

      // Verify access by fetching related profiles
      const { data: guardian } = await supabase
        .from('profiles')
        .select('id, company_id')
        .eq('id', relationship.guardian_id)
        .single();

      const { data: student } = await supabase
        .from('profiles')
        .select('id, company_id')
        .eq('id', relationship.student_id)
        .single();

      if (!guardian || !student) {
        res.status(404).json({ error: 'Related profiles not found' });
        return;
      }

      // Check permissions
      if (req.user!.role === 'guardian' && guardian.id !== req.user!.id) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }

      if (req.user!.role === 'student' && student.id !== req.user!.id) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }

      if (req.user!.role === 'admin') {
        if (
          guardian.company_id !== req.user!.company_id ||
          student.company_id !== req.user!.company_id
        ) {
          res.status(403).json({ error: 'Forbidden' });
          return;
        }
      }

      res.json(relationship);
    } catch (error) {
      console.error('Get profile guardian error:', error);
      res
        .status(500)
        .json({ error: 'Failed to get guardian-student relationship' });
    }
  }
);

// Create guardian-student relationship (admin only)
router.post(
  '/',
  authenticate,
  requireRole('admin'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const payload = CreateProfileGuardianSchema.parse(req.body);

      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Verify guardian and student exist and belong to the same company
      const { data: guardian, error: guardianError } = await supabase
        .from('profiles')
        .select('id, role, company_id')
        .eq('id', payload.guardian_id)
        .single();

      if (guardianError || !guardian) {
        res.status(404).json({ error: 'Guardian profile not found' });
        return;
      }

      if (guardian.role !== 'guardian') {
        res.status(400).json({
          error: 'guardian_id must reference a profile with role "guardian"',
        });
        return;
      }

      if (guardian.company_id !== req.user!.company_id) {
        res
          .status(403)
          .json({ error: 'Guardian does not belong to your company' });
        return;
      }

      const { data: student, error: studentError } = await supabase
        .from('profiles')
        .select('id, role, company_id')
        .eq('id', payload.student_id)
        .single();

      if (studentError || !student) {
        res.status(404).json({ error: 'Student profile not found' });
        return;
      }

      if (student.role !== 'student') {
        res.status(400).json({
          error: 'student_id must reference a profile with role "student"',
        });
        return;
      }

      if (student.company_id !== req.user!.company_id) {
        res
          .status(403)
          .json({ error: 'Student does not belong to your company' });
        return;
      }

      if (guardian.company_id !== student.company_id) {
        res.status(400).json({
          error: 'Guardian and student must belong to the same company',
        });
        return;
      }

      // Check if relationship already exists
      const { data: existingRelationship } = await supabase
        .from('profile_guardians')
        .select('id')
        .eq('guardian_id', payload.guardian_id)
        .eq('student_id', payload.student_id)
        .single();

      if (existingRelationship) {
        res
          .status(400)
          .json({ error: 'Guardian-student relationship already exists' });
        return;
      }

      const { data: relationship, error } = await supabase
        .from('profile_guardians')
        .insert({
          guardian_id: payload.guardian_id,
          student_id: payload.student_id,
        })
        .select()
        .single();

      if (error) {
        console.error('Create profile guardian error:', error);
        res
          .status(500)
          .json({ error: 'Failed to create guardian-student relationship' });
        return;
      }

      res.status(201).json(relationship);
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ error: 'Invalid request', details: error });
        return;
      }
      console.error('Create profile guardian error:', error);
      res
        .status(500)
        .json({ error: 'Failed to create guardian-student relationship' });
    }
  }
);

// Delete guardian-student relationship (admin only)
router.delete(
  '/:id',
  authenticate,
  requireRole('admin'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Verify relationship exists and belongs to company
      const { data: relationship, error: relationshipError } = await supabase
        .from('profile_guardians')
        .select('id, guardian_id, student_id')
        .eq('id', id)
        .single();

      if (relationshipError || !relationship) {
        res
          .status(404)
          .json({ error: 'Guardian-student relationship not found' });
        return;
      }

      // Verify both profiles belong to the company
      const { data: guardian } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', relationship.guardian_id)
        .single();

      if (!guardian || guardian.company_id !== req.user!.company_id) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }

      const { data: student } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', relationship.student_id)
        .single();

      if (!student || student.company_id !== req.user!.company_id) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }

      const { error } = await supabase
        .from('profile_guardians')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Delete profile guardian error:', error);
        res
          .status(500)
          .json({ error: 'Failed to delete guardian-student relationship' });
        return;
      }

      res.json({
        success: true,
        message: 'Guardian-student relationship deleted successfully',
      });
    } catch (error) {
      console.error('Delete profile guardian error:', error);
      res
        .status(500)
        .json({ error: 'Failed to delete guardian-student relationship' });
    }
  }
);

export { router as profileGuardiansRouter };
