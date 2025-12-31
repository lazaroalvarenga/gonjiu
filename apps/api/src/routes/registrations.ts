import { Router, Response } from 'express';
import { createServerClient } from '@gonjiu/supabase';
import {
  ApproveRegistrationSchema,
  PendingRegistrationSchema,
} from '@gonjiu/types';
import {
  authenticate,
  requireRole,
  AuthenticatedRequest,
} from '../middleware/auth';

const router: Router = Router();

// Get all pending registrations
router.get(
  '/pending',
  authenticate,
  requireRole('admin'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      const { data: registrations, error } = await supabase
        .from('pending_registrations')
        .select('*')
        .eq('company_id', req.user!.company_id)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Get pending registrations error:', error);
        res.status(500).json({ error: 'Failed to get pending registrations' });
        return;
      }

      res.json(registrations || []);
    } catch (error) {
      console.error('Get pending registrations error:', error);
      res.status(500).json({ error: 'Failed to get pending registrations' });
    }
  }
);

// Get single registration
router.get(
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

      const { data: registration, error } = await supabase
        .from('pending_registrations')
        .select('*')
        .eq('id', id)
        .eq('company_id', req.user!.company_id)
        .single();

      if (error || !registration) {
        res.status(404).json({ error: 'Registration not found' });
        return;
      }

      res.json(registration);
    } catch (error) {
      console.error('Get registration error:', error);
      res.status(500).json({ error: 'Failed to get registration' });
    }
  }
);

// Approve registration
router.post(
  '/:id/approve',
  authenticate,
  requireRole('admin'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const payload = ApproveRegistrationSchema.parse(req.body);
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Get registration
      const { data: registration, error: regError } = await supabase
        .from('pending_registrations')
        .select('*')
        .eq('id', id)
        .eq('company_id', req.user!.company_id)
        .eq('status', 'pending')
        .single();

      if (regError || !registration) {
        res
          .status(404)
          .json({ error: 'Registration not found or already processed' });
        return;
      }

      const regData = registration as any;

      // Get profile (should exist from registration)
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', regData.email)
        .eq('company_id', req.user!.company_id)
        .single();

      if (profileError || !profile) {
        res.status(404).json({ error: 'Profile not found' });
        return;
      }

      const profileData = profile as any;

      // Update profile status
      const updateData: any = {
        status: 'active',
        is_lead: payload.type === 'lead',
      };

      // If approving as student, create subscription
      if (payload.type === 'student') {
        if (!payload.price_id) {
          res
            .status(400)
            .json({ error: 'price_id required when approving as student' });
          return;
        }

        // Get price details
        const { data: price, error: priceError } = await supabase
          .from('prices')
          .select('*, products(*)')
          .eq('id', payload.price_id)
          .eq('active', true)
          .single();

        if (priceError || !price) {
          res.status(404).json({ error: 'Price not found' });
          return;
        }

        const priceData = price as any;
        const amount =
          payload.adjusted_amount !== undefined
            ? payload.adjusted_amount
            : priceData.amount;

        // Calculate period dates
        const startDate = payload.start_date
          ? new Date(payload.start_date)
          : new Date();
        const endDate = new Date(startDate);
        endDate.setMonth(endDate.getMonth() + 1); // Assuming monthly

        // Create subscription
        const { data: subscription, error: subError } = await supabase
          .from('subscriptions')
          .insert({
            profile_id: profileData.id,
            price_id: payload.price_id,
            status: 'active',
            current_period_start: startDate.toISOString(),
            current_period_end: endDate.toISOString(),
          })
          .select()
          .single();

        if (subError) {
          console.error('Create subscription error:', subError);
          res.status(500).json({ error: 'Failed to create subscription' });
          return;
        }

        // Create graduation history if graduation_id provided
        if (payload.graduation_id) {
          await supabase.from('profile_graduation_history').insert({
            profile_id: profileData.id,
            graduation_level_id: payload.graduation_id,
            awarded_by: req.user!.id,
          });
        }
      }

      // Handle guardian if provided
      if (payload.guardian_id) {
        // Check if guardian exists
        const { data: guardian } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', payload.guardian_id)
          .eq('company_id', req.user!.company_id)
          .eq('role', 'guardian')
          .single();

        if (guardian) {
          // Create guardian relationship
          await supabase.from('profile_guardians').insert({
            guardian_id: payload.guardian_id,
            student_id: profileData.id,
          });
        }
      } else if (regData.guardian_name && regData.guardian_email) {
        // Create guardian from registration data
        // First create auth user for guardian
        const { data: guardianAuth, error: guardianAuthError } =
          await supabase.auth.admin.createUser({
            email: regData.guardian_email,
            email_confirm: true,
          });

        if (!guardianAuthError && guardianAuth?.user) {
          // Create guardian profile
          const { data: guardianProfile } = await supabase
            .from('profiles')
            .insert({
              id: guardianAuth.user.id,
              company_id: req.user!.company_id,
              role: 'guardian',
              full_name: regData.guardian_name,
              email: regData.guardian_email,
              phone: regData.guardian_phone || null,
              status: 'active',
            })
            .select()
            .single();

          if (guardianProfile) {
            // Create guardian relationship
            await supabase.from('profile_guardians').insert({
              guardian_id: (guardianProfile as any).id,
              student_id: profileData.id,
            });
          }
        }
      }

      // Update profile
      await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', profileData.id);

      // Update registration
      await supabase
        .from('pending_registrations')
        .update({
          status: 'approved',
          approved_as: payload.type,
          approved_at: new Date().toISOString(),
          approved_by: req.user!.id,
        })
        .eq('id', id);

      // Update analytics
      await supabase
        .from('invite_analytics')
        .update({ approved_at: new Date().toISOString() })
        .eq('registration_id', id);

      res.json({
        success: true,
        student_id: profileData.id,
        type: payload.type,
      });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res
          .status(400)
          .json({ error: 'Invalid request data', details: error.errors });
        return;
      }
      console.error('Approve registration error:', error);
      res.status(500).json({ error: 'Failed to approve registration' });
    }
  }
);

export { router as registrationsRouter };
