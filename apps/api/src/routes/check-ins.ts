import { Router, Response } from 'express';
import { createServerClient } from '@gonjiu/supabase';
import { CreateCheckInSchema, CheckInValidation } from '@gonjiu/types';
import {
  authenticate,
  requireRole,
  AuthenticatedRequest,
} from '../middleware/auth';

const router: Router = Router();

// Validate if user can check in
router.get(
  '/validate/:classOccurrenceId',
  authenticate,
  requireRole('student', 'admin', 'professor'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { classOccurrenceId } = req.params;
      const profileId =
        req.user!.role === 'admin' || req.user!.role === 'professor'
          ? (req.query.profileId as string)
          : req.user!.id;

      if (!profileId) {
        res.status(400).json({ error: 'profileId required for admin' });
        return;
      }

      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Get subscription
      const { data: subscription } = await supabase
        .from('subscriptions')
        .select('status, current_period_end')
        .eq('profile_id', profileId)
        .eq('status', 'active')
        .single();

      if (!subscription) {
        const response: CheckInValidation = {
          can_check_in: false,
          reason: 'No active subscription',
        };
        res.json(response);
        return;
      }

      // Check if subscription is active or past_due within tolerance (7 days)
      const now = new Date();
      const periodEnd = new Date(subscription.current_period_end);
      const daysPastDue = Math.floor(
        (now.getTime() - periodEnd.getTime()) / (1000 * 60 * 60 * 24)
      );
      const toleranceDays = 7;

      if (daysPastDue > toleranceDays) {
        const response: CheckInValidation = {
          can_check_in: false,
          reason: 'Subscription past due beyond tolerance period',
        };
        res.json(response);
        return;
      }

      // Check if already checked in
      const { data: existingCheckIn } = await supabase
        .from('check_ins')
        .select('id')
        .eq('profile_id', profileId)
        .eq('class_occurrence_id', classOccurrenceId)
        .single();

      if (existingCheckIn) {
        const response: CheckInValidation = {
          can_check_in: false,
          reason: 'Already checked in',
        };
        res.json(response);
        return;
      }

      const response: CheckInValidation = {
        can_check_in: true,
      };
      res.json(response);
    } catch (error) {
      console.error('Check-in validation error:', error);
      res.status(500).json({ error: 'Validation failed' });
    }
  }
);

// Create check-in
router.post(
  '/',
  authenticate,
  requireRole('student', 'admin', 'professor'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const payload = CreateCheckInSchema.parse(req.body);
      const profileId =
        req.user!.role === 'admin' || req.user!.role === 'professor'
          ? payload.profile_id
          : req.user!.id;

      // Validate check-in permission
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Get subscription
      const { data: subscription } = await supabase
        .from('subscriptions')
        .select('status, current_period_end')
        .eq('profile_id', profileId)
        .in('status', ['active', 'past_due'])
        .single();

      if (!subscription) {
        res.status(400).json({ error: 'No active subscription' });
        return;
      }

      // Check tolerance period
      const now = new Date();
      const periodEnd = new Date(subscription.current_period_end);
      const daysPastDue = Math.floor(
        (now.getTime() - periodEnd.getTime()) / (1000 * 60 * 60 * 24)
      );
      const toleranceDays = 7;

      if (subscription.status === 'past_due' && daysPastDue > toleranceDays) {
        res
          .status(400)
          .json({ error: 'Subscription past due beyond tolerance' });
        return;
      }

      // Check if already checked in
      const { data: existingCheckIn } = await supabase
        .from('check_ins')
        .select('id')
        .eq('profile_id', profileId)
        .eq('class_occurrence_id', payload.class_occurrence_id)
        .single();

      if (existingCheckIn) {
        res.status(400).json({ error: 'Already checked in' });
        return;
      }

      // Create check-in
      const { data: checkIn, error } = await supabase
        .from('check_ins')
        .insert({
          profile_id: profileId,
          class_occurrence_id: payload.class_occurrence_id,
        })
        .select()
        .single();

      if (error) {
        console.error('Check-in creation error:', error);
        res.status(500).json({ error: 'Failed to create check-in' });
        return;
      }

      res.status(201).json(checkIn);
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ error: 'Invalid request', details: error });
        return;
      }
      console.error('Check-in error:', error);
      res.status(500).json({ error: 'Check-in failed' });
    }
  }
);

// Get user's check-ins
router.get(
  '/',
  authenticate,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const profileId = req.query.profileId as string | undefined;
      const all = req.query.all === 'true';
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Admin and professor can see all check-ins in their company
      // Students and guardians can only see their own (or their students')
      const isAdminOrProfessor =
        req.user!.role === 'admin' || req.user!.role === 'professor';
      const targetProfileId =
        profileId || (isAdminOrProfessor && all ? undefined : req.user!.id);

      let query = supabase
        .from('check_ins')
        .select(
          '*, class_occurrences(*, classes(*)), profiles(id, full_name, email, avatar_url)'
        )
        .order('checked_in_at', { ascending: false })
        .limit(500); // Increased limit for admin/professor view

      // If not admin/professor requesting all, filter by profileId
      if (targetProfileId) {
        query = query.eq('profile_id', targetProfileId);
      }
      // If admin/professor and all=true, RLS will filter by company automatically

      const { data: checkIns, error } = await query;

      if (error) {
        console.error('Get check-ins error:', error);
        res.status(500).json({ error: 'Failed to get check-ins' });
        return;
      }

      res.json(checkIns || []);
    } catch (error) {
      console.error('Get check-ins error:', error);
      res.status(500).json({ error: 'Failed to get check-ins' });
    }
  }
);

// Delete check-in (admin or professor only)
router.delete(
  '/:id',
  authenticate,
  requireRole('admin', 'professor'),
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

      // Get check-in to verify it exists and belongs to the company
      const { data: checkIn, error: fetchError } = await supabase
        .from('check_ins')
        .select('*, profiles!inner(id, company_id)')
        .eq('id', id)
        .eq('profiles.company_id', req.user!.company_id)
        .single();

      if (fetchError || !checkIn) {
        if (fetchError?.code === 'PGRST116') {
          res.status(404).json({ error: 'Check-in not found' });
          return;
        }
        console.error('Get check-in error:', fetchError);
        res.status(500).json({ error: 'Failed to verify check-in' });
        return;
      }

      // Delete check-in
      const { error: deleteError } = await supabase
        .from('check_ins')
        .delete()
        .eq('id', id);

      if (deleteError) {
        console.error('Check-in deletion error:', deleteError);
        res.status(500).json({ error: 'Failed to delete check-in' });
        return;
      }

      res.status(204).send();
    } catch (error) {
      console.error('Delete check-in error:', error);
      res.status(500).json({ error: 'Failed to delete check-in' });
    }
  }
);

export { router as checkInsRouter };
