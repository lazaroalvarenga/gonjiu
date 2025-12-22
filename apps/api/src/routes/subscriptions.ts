import { Router, Response } from 'express';
import { createServerClient } from '@gonjiu/supabase';
import {
  CreateSubscriptionSchema,
  SubscriptionStatusSchema,
} from '@gonjiu/types';
import {
  authenticate,
  requireRole,
  AuthenticatedRequest,
} from '../middleware/auth';

const router: Router = Router();

// Helper function to calculate next period dates (monthly)
function calculateNextPeriod(
  startDate: Date,
  months: number = 1
): { start: Date; end: Date } {
  const start = new Date(startDate);
  const end = new Date(startDate);
  end.setMonth(end.getMonth() + months);
  return { start, end };
}

// Get all subscriptions
router.get(
  '/',
  authenticate,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const profileId = req.query.profileId as string | undefined;
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Build query based on user role
      let query = supabase
        .from('subscriptions')
        .select('*, prices(*, products(*)), profiles(id, full_name, email)')
        .order('created_at', { ascending: false });

      if (req.user!.role === 'admin') {
        // Admin can see all subscriptions in their company
        // Filter by profileId if provided
        if (profileId) {
          // Verify profile belongs to company
          const { data: profile } = await supabase
            .from('profiles')
            .select('company_id')
            .eq('id', profileId)
            .eq('company_id', req.user!.company_id)
            .single();

          if (!profile) {
            res.status(404).json({ error: 'Profile not found' });
            return;
          }

          query = query.eq('profile_id', profileId);
        } else {
          // Get all profiles in company and filter subscriptions
          const { data: companyProfiles } = await supabase
            .from('profiles')
            .select('id')
            .eq('company_id', req.user!.company_id);

          if (companyProfiles) {
            const profileIds = companyProfiles.map((p) => p.id);
            query = query.in('profile_id', profileIds);
          }
        }
      } else if (req.user!.role === 'guardian') {
        // Guardian can see subscriptions of their linked students
        if (profileId) {
          // Verify guardian-student relationship
          const { data: relationship } = await supabase
            .from('profile_guardians')
            .select('id')
            .eq('guardian_id', req.user!.id)
            .eq('student_id', profileId)
            .single();

          if (!relationship) {
            res.status(403).json({ error: 'Forbidden' });
            return;
          }

          query = query.eq('profile_id', profileId);
        } else {
          // Get all students linked to this guardian
          const { data: relationships } = await supabase
            .from('profile_guardians')
            .select('student_id')
            .eq('guardian_id', req.user!.id);

          if (relationships && relationships.length > 0) {
            const studentIds = relationships.map((r) => r.student_id);
            query = query.in('profile_id', studentIds);
          } else {
            // No students linked, return empty array
            query = query.eq(
              'profile_id',
              '00000000-0000-0000-0000-000000000000'
            ); // Empty result
          }
        }
      } else {
        // Students only see their own subscriptions
        query = query.eq('profile_id', req.user!.id);
      }

      const { data: subscriptions, error } = await query;

      if (error) {
        console.error('Get subscriptions error:', error);
        res.status(500).json({ error: 'Failed to get subscriptions' });
        return;
      }

      res.json(subscriptions || []);
    } catch (error) {
      console.error('Get subscriptions error:', error);
      res.status(500).json({ error: 'Failed to get subscriptions' });
    }
  }
);

// Get single subscription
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

      const { data: subscription, error } = await supabase
        .from('subscriptions')
        .select(
          '*, prices(*, products(*)), profiles(id, full_name, email, company_id)'
        )
        .eq('id', id)
        .single();

      if (error || !subscription) {
        res.status(404).json({ error: 'Subscription not found' });
        return;
      }

      // Type assertion for joined data
      const subWithProfile = subscription as any;

      // Check permissions
      if (req.user!.role !== 'admin') {
        if (subWithProfile.profiles?.id !== req.user!.id) {
          res.status(403).json({ error: 'Forbidden' });
          return;
        }
      } else {
        // Admin can only see subscriptions from their company
        if (subWithProfile.profiles?.company_id !== req.user!.company_id) {
          res.status(403).json({ error: 'Forbidden' });
          return;
        }
      }

      res.json(subscription);
    } catch (error) {
      console.error('Get subscription error:', error);
      res.status(500).json({ error: 'Failed to get subscription' });
    }
  }
);

// Create subscription (admin only)
router.post(
  '/',
  authenticate,
  requireRole('admin'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const payload = CreateSubscriptionSchema.parse(req.body);

      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Verify profile exists and belongs to company
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, company_id, role')
        .eq('id', payload.profile_id)
        .eq('company_id', req.user!.company_id)
        .single();

      if (profileError || !profile) {
        res.status(404).json({ error: 'Profile not found' });
        return;
      }

      // Only students can have subscriptions
      if (profile.role !== 'student') {
        res.status(400).json({ error: 'Only students can have subscriptions' });
        return;
      }

      // Verify price exists and product belongs to company
      const { data: priceData, error: priceDataError } = await supabase
        .from('prices')
        .select('id, product_id, products!inner(company_id)')
        .eq('id', payload.price_id)
        .single();

      if (priceDataError || !priceData) {
        res.status(404).json({ error: 'Price not found' });
        return;
      }

      const priceWithProduct = priceData as any;
      if (priceWithProduct.products?.company_id !== req.user!.company_id) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }

      // Check if student already has an active subscription
      const { data: existingSubscription } = await supabase
        .from('subscriptions')
        .select('id')
        .eq('profile_id', payload.profile_id)
        .in('status', ['active', 'past_due'])
        .single();

      if (existingSubscription) {
        res.status(400).json({
          error:
            'Student already has an active subscription. Cancel the existing one first.',
        });
        return;
      }

      // Parse dates
      const currentPeriodStart = new Date(payload.current_period_start);
      const currentPeriodEnd = new Date(payload.current_period_end);

      if (
        isNaN(currentPeriodStart.getTime()) ||
        isNaN(currentPeriodEnd.getTime())
      ) {
        res.status(400).json({ error: 'Invalid date format' });
        return;
      }

      if (currentPeriodEnd <= currentPeriodStart) {
        res.status(400).json({
          error: 'current_period_end must be after current_period_start',
        });
        return;
      }

      const { data: subscription, error } = await supabase
        .from('subscriptions')
        .insert({
          profile_id: payload.profile_id,
          price_id: payload.price_id,
          status: payload.status || 'active',
          current_period_start: currentPeriodStart.toISOString(),
          current_period_end: currentPeriodEnd.toISOString(),
        })
        .select('*, prices(*, products(*))')
        .single();

      if (error) {
        console.error('Create subscription error:', error);
        res.status(500).json({ error: 'Failed to create subscription' });
        return;
      }

      res.status(201).json(subscription);
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ error: 'Invalid request', details: error });
        return;
      }
      console.error('Create subscription error:', error);
      res.status(500).json({ error: 'Failed to create subscription' });
    }
  }
);

// Update subscription (admin only - mainly for status changes)
router.patch(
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

      // Verify subscription exists and belongs to company
      const { data: existingSubscription, error: checkError } = await supabase
        .from('subscriptions')
        .select('id, profile_id, profiles!inner(company_id)')
        .eq('id', id)
        .single();

      if (checkError || !existingSubscription) {
        res.status(404).json({ error: 'Subscription not found' });
        return;
      }

      const subWithProfile = existingSubscription as any;
      if (subWithProfile.profiles?.company_id !== req.user!.company_id) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }

      // Build update object (only allowed fields)
      const updateData: {
        status?: string;
        current_period_start?: string;
        current_period_end?: string;
      } = {};

      if (req.body.status !== undefined) {
        // Validate status
        const statusResult = SubscriptionStatusSchema.safeParse(
          req.body.status
        );
        if (!statusResult.success) {
          res.status(400).json({
            error: `Status must be one of: ${SubscriptionStatusSchema.options.join(', ')}`,
          });
          return;
        }
        updateData.status = statusResult.data;
      }

      if (req.body.current_period_start !== undefined) {
        const startDate = new Date(req.body.current_period_start);
        if (isNaN(startDate.getTime())) {
          res.status(400).json({ error: 'Invalid current_period_start date' });
          return;
        }
        updateData.current_period_start = startDate.toISOString();
      }

      if (req.body.current_period_end !== undefined) {
        const endDate = new Date(req.body.current_period_end);
        if (isNaN(endDate.getTime())) {
          res.status(400).json({ error: 'Invalid current_period_end date' });
          return;
        }
        updateData.current_period_end = endDate.toISOString();
      }

      // Validate period dates if both are being updated
      if (
        updateData.current_period_start &&
        updateData.current_period_end &&
        new Date(updateData.current_period_end) <=
          new Date(updateData.current_period_start)
      ) {
        res.status(400).json({
          error: 'current_period_end must be after current_period_start',
        });
        return;
      }

      if (Object.keys(updateData).length === 0) {
        res.status(400).json({ error: 'No valid fields to update' });
        return;
      }

      const { data: subscription, error } = await supabase
        .from('subscriptions')
        .update(updateData)
        .eq('id', id)
        .select('*, prices(*, products(*))')
        .single();

      if (error) {
        console.error('Update subscription error:', error);
        res.status(500).json({ error: 'Failed to update subscription' });
        return;
      }

      res.json(subscription);
    } catch (error) {
      console.error('Update subscription error:', error);
      res.status(500).json({ error: 'Failed to update subscription' });
    }
  }
);

export { router as subscriptionsRouter };
