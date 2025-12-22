import { Router, Response } from 'express';
import { createServerClient } from '@gonjiu/supabase';
import { CreateProfileSchema, RoleSchema } from '@gonjiu/types';
import {
  authenticate,
  requireRole,
  AuthenticatedRequest,
} from '../middleware/auth';

const router: Router = Router();

// Get all profiles for the company
router.get(
  '/',
  authenticate,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const role = req.query.role as string | undefined;
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      let query = supabase
        .from('profiles')
        .select('*')
        .eq('company_id', req.user!.company_id)
        .order('created_at', { ascending: false });

      // Filter by role if provided
      if (role) {
        const roleResult = RoleSchema.safeParse(role);
        if (!roleResult.success) {
          res.status(400).json({
            error: `Role must be one of: ${RoleSchema.options.join(', ')}`,
          });
          return;
        }
        query = query.eq('role', roleResult.data);
      }

      const { data: profiles, error } = await query;

      if (error) {
        console.error('Get profiles error:', error);
        res.status(500).json({ error: 'Failed to get profiles' });
        return;
      }

      res.json(profiles || []);
    } catch (error) {
      console.error('Get profiles error:', error);
      res.status(500).json({ error: 'Failed to get profiles' });
    }
  }
);

// Get single profile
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

      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .eq('company_id', req.user!.company_id)
        .single();

      if (error || !profile) {
        res.status(404).json({ error: 'Profile not found' });
        return;
      }

      res.json(profile);
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ error: 'Failed to get profile' });
    }
  }
);

// Create profile (admin only)
router.post(
  '/',
  authenticate,
  requireRole('admin'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const payload = CreateProfileSchema.parse({
        ...req.body,
        company_id: req.user!.company_id, // Force company_id from authenticated user
      });

      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Check if profile already exists
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('id, email')
        .eq('email', payload.email)
        .maybeSingle();

      if (existingProfile) {
        res.status(400).json({ error: 'Email already registered' });
        return;
      }

      // Check if user already exists in Auth
      let authUserId: string;
      // List users and find by email (getUserByEmail doesn't exist in admin API)
      const { data: usersList } = await supabase.auth.admin.listUsers();
      const existingAuthUser = usersList?.users.find(
        (u) => u.email === payload.email
      );

      if (existingAuthUser) {
        // User exists in Auth, use existing ID
        authUserId = existingAuthUser.id;
        console.log(`Using existing Auth user: ${authUserId}`);
      } else {
        // Create new user in Supabase Auth
        const { data: authUser, error: authError } =
          await supabase.auth.admin.createUser({
            email: payload.email,
            password: payload.password,
            email_confirm: true, // Auto-confirm email (for MVP, admin creates users)
          });

        if (authError || !authUser.user) {
          console.error('Create auth user error:', authError);
          res.status(500).json({
            error: 'Failed to create user account',
            details: authError?.message,
          });
          return;
        }

        authUserId = authUser.user.id;
      }

      // Create profile in database
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authUserId,
          company_id: payload.company_id,
          role: payload.role,
          full_name: payload.full_name,
          email: payload.email,
          phone: payload.phone || null,
          birth_date: payload.birth_date || null,
          avatar_url: payload.avatar_url || null,
        })
        .select()
        .single();

      if (profileError) {
        // If profile creation fails and we created a new auth user, try to clean up
        console.error('Create profile error:', profileError);
        if (!existingAuthUser) {
          // Only delete if we created the user (not if it already existed)
          await supabase.auth.admin.deleteUser(authUserId);
        }
        res.status(500).json({ error: 'Failed to create profile' });
        return;
      }

      res.status(201).json(profile);
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ error: 'Invalid request', details: error });
        return;
      }
      console.error('Create profile error:', error);
      res.status(500).json({ error: 'Failed to create profile' });
    }
  }
);

// Update own profile (any authenticated user)
router.patch(
  '/me',
  authenticate,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user!.id;
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Get existing profile
      const { data: existingProfile, error: checkError } = await supabase
        .from('profiles')
        .select('id, email')
        .eq('id', userId)
        .single();

      if (checkError || !existingProfile) {
        res.status(404).json({ error: 'Profile not found' });
        return;
      }

      // Build update object (only allowed fields - no role, no email change)
      const updateData: {
        full_name?: string;
        phone?: string | null;
        birth_date?: string | null;
      } = {};

      if (req.body.full_name !== undefined) {
        if (
          typeof req.body.full_name !== 'string' ||
          req.body.full_name.length === 0
        ) {
          res
            .status(400)
            .json({ error: 'Full name must be a non-empty string' });
          return;
        }
        updateData.full_name = req.body.full_name;
      }

      if (req.body.phone !== undefined) {
        updateData.phone =
          req.body.phone === null || req.body.phone === ''
            ? null
            : req.body.phone;
      }

      if (req.body.birth_date !== undefined) {
        if (req.body.birth_date === null || req.body.birth_date === '') {
          updateData.birth_date = null;
        } else {
          // Validate date format
          const date = new Date(req.body.birth_date);
          if (isNaN(date.getTime())) {
            res.status(400).json({ error: 'Invalid birth_date format' });
            return;
          }
          updateData.birth_date = req.body.birth_date;
        }
      }

      if (Object.keys(updateData).length === 0) {
        res.status(400).json({ error: 'No valid fields to update' });
        return;
      }

      const { data: profile, error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', userId)
        .select()
        .single();

      if (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: 'Failed to update profile' });
        return;
      }

      res.json(profile);
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ error: 'Failed to update profile' });
    }
  }
);

// Update profile (admin only)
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

      // Verify profile exists and belongs to company
      const { data: existingProfile, error: checkError } = await supabase
        .from('profiles')
        .select('id, email')
        .eq('id', id)
        .eq('company_id', req.user!.company_id)
        .single();

      if (checkError || !existingProfile) {
        res.status(404).json({ error: 'Profile not found' });
        return;
      }

      // Build update object (only allowed fields)
      const updateData: {
        full_name?: string;
        email?: string;
        phone?: string | null;
        birth_date?: string | null;
        avatar_url?: string | null;
        role?: string;
      } = {};

      if (req.body.full_name !== undefined) {
        if (
          typeof req.body.full_name !== 'string' ||
          req.body.full_name.length === 0
        ) {
          res
            .status(400)
            .json({ error: 'Full name must be a non-empty string' });
          return;
        }
        updateData.full_name = req.body.full_name;
      }

      if (req.body.email !== undefined) {
        if (
          typeof req.body.email !== 'string' ||
          !req.body.email.includes('@')
        ) {
          res
            .status(400)
            .json({ error: 'Email must be a valid email address' });
          return;
        }

        // Check if email is already taken by another user
        if (req.body.email !== existingProfile.email) {
          const { data: emailCheck } = await supabase
            .from('profiles')
            .select('id')
            .eq('email', req.body.email)
            .neq('id', id)
            .single();

          if (emailCheck) {
            res.status(400).json({ error: 'Email already registered' });
            return;
          }

          // Update email in Auth as well
          const { error: authUpdateError } =
            await supabase.auth.admin.updateUserById(id, {
              email: req.body.email,
            });

          if (authUpdateError) {
            console.error('Update auth email error:', authUpdateError);
            res.status(500).json({ error: 'Failed to update email' });
            return;
          }
        }

        updateData.email = req.body.email;
      }

      if (req.body.phone !== undefined) {
        updateData.phone =
          req.body.phone === null || req.body.phone === ''
            ? null
            : req.body.phone;
      }

      if (req.body.birth_date !== undefined) {
        if (req.body.birth_date === null || req.body.birth_date === '') {
          updateData.birth_date = null;
        } else {
          // Validate date format
          const date = new Date(req.body.birth_date);
          if (isNaN(date.getTime())) {
            res.status(400).json({ error: 'Invalid birth_date format' });
            return;
          }
          updateData.birth_date = req.body.birth_date;
        }
      }

      if (req.body.avatar_url !== undefined) {
        if (req.body.avatar_url === null || req.body.avatar_url === '') {
          updateData.avatar_url = null;
        } else if (typeof req.body.avatar_url !== 'string') {
          res
            .status(400)
            .json({ error: 'avatar_url must be a valid URL string or null' });
          return;
        } else {
          // Basic URL validation
          try {
            new URL(req.body.avatar_url);
            updateData.avatar_url = req.body.avatar_url.trim();
          } catch {
            res.status(400).json({ error: 'avatar_url must be a valid URL' });
            return;
          }
        }
      }

      if (req.body.role !== undefined) {
        const roleResult = RoleSchema.safeParse(req.body.role);
        if (!roleResult.success) {
          res.status(400).json({
            error: `Role must be one of: ${RoleSchema.options.join(', ')}`,
          });
          return;
        }
        updateData.role = roleResult.data;
      }

      if (Object.keys(updateData).length === 0) {
        res.status(400).json({ error: 'No valid fields to update' });
        return;
      }

      const { data: profile, error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: 'Failed to update profile' });
        return;
      }

      res.json(profile);
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ error: 'Failed to update profile' });
    }
  }
);

// Delete profile (admin only)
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

      // Verify profile exists and belongs to company
      const { data: existingProfile, error: checkError } = await supabase
        .from('profiles')
        .select('id, role')
        .eq('id', id)
        .eq('company_id', req.user!.company_id)
        .single();

      if (checkError || !existingProfile) {
        res.status(404).json({ error: 'Profile not found' });
        return;
      }

      // Prevent deleting admin profiles (safety check)
      if (existingProfile.role === 'admin') {
        res.status(400).json({
          error: 'Cannot delete admin profiles for security reasons',
        });
        return;
      }

      // Check for active subscriptions (students)
      if (existingProfile.role === 'student') {
        const { data: activeSubscription } = await supabase
          .from('subscriptions')
          .select('id')
          .eq('profile_id', id)
          .in('status', ['active', 'past_due'])
          .limit(1);

        if (activeSubscription && activeSubscription.length > 0) {
          res.status(400).json({
            error:
              'Cannot delete student with active subscription. Cancel subscription first.',
          });
          return;
        }
      }

      // Delete profile (cascade will handle related records)
      // Also delete auth user
      const { error: deleteError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', id);

      if (deleteError) {
        console.error('Delete profile error:', deleteError);
        res.status(500).json({ error: 'Failed to delete profile' });
        return;
      }

      // Delete auth user (this should cascade delete profile, but let's be explicit)
      const { error: authDeleteError } =
        await supabase.auth.admin.deleteUser(id);

      if (authDeleteError) {
        console.error('Delete auth user error:', authDeleteError);
        // Profile is already deleted, so we'll just log the error
      }

      res.json({ success: true, message: 'Profile deleted successfully' });
    } catch (error) {
      console.error('Delete profile error:', error);
      res.status(500).json({ error: 'Failed to delete profile' });
    }
  }
);

export { router as profilesRouter };
