import { Router, Request, Response } from 'express';
import { createServerClient } from '@gonjiu/supabase';
import {
  LoginPayloadSchema,
  CheckEmailPayloadSchema,
  CreatePasswordPayloadSchema,
  SignUpPayloadSchema,
} from '@gonjiu/types';
import { authenticate, AuthenticatedRequest } from '../middleware/auth';

const router: Router = Router();

// Login
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const payload = LoginPayloadSchema.parse(req.body);
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      res.status(500).json({ error: 'Server configuration error' });
      return;
    }

    const supabase = createServerClient(supabaseUrl, supabaseKey);
    const {
      data: { user, session },
      error,
    } = await supabase.auth.signInWithPassword({
      email: payload.email,
      password: payload.password,
    });

    if (error || !user || !session) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // Get user profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('id, email, role, company_id, full_name')
      .eq('id', user.id)
      .single();

    res.json({
      user: profile,
      session: {
        access_token: session.access_token,
        refresh_token: session.refresh_token,
      },
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      res.status(400).json({ error: 'Invalid request', details: error });
      return;
    }
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Check email
router.post(
  '/check-email',
  async (req: Request, res: Response): Promise<void> => {
    try {
      const payload = CheckEmailPayloadSchema.parse(req.body);
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Check if user exists in auth
      const { data: authUser } = await supabase.auth.admin.getUserByEmail(
        payload.email
      );

      if (!authUser?.user) {
        res.json({ exists: false, has_password: false });
        return;
      }

      // Get profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, has_password')
        .eq('id', authUser.user.id)
        .single();

      res.json({
        exists: true,
        has_password: profile?.has_password ?? false,
        full_name: profile?.full_name,
      });
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ error: 'Invalid request', details: error });
        return;
      }
      console.error('Check email error:', error);
      res.status(500).json({ error: 'Failed to check email' });
    }
  }
);

// Create password (for existing user without password)
router.post(
  '/create-password',
  async (req: Request, res: Response): Promise<void> => {
    try {
      const payload = CreatePasswordPayloadSchema.parse(req.body);
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Get user by email
      const { data: authUser } = await supabase.auth.admin.getUserByEmail(
        payload.email
      );

      if (!authUser?.user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      // Update password
      const { error: updateError } = await supabase.auth.admin.updateUserById(
        authUser.user.id,
        { password: payload.password }
      );

      if (updateError) {
        res
          .status(400)
          .json({ error: 'Failed to update password', details: updateError });
        return;
      }

      // Update has_password in profile
      await supabase
        .from('profiles')
        .update({ has_password: true })
        .eq('id', authUser.user.id);

      res.json({ success: true });
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ error: 'Invalid request', details: error });
        return;
      }
      console.error('Create password error:', error);
      res.status(500).json({ error: 'Failed to create password' });
    }
  }
);

// Sign up (new user)
router.post('/signup', async (req: Request, res: Response): Promise<void> => {
  try {
    const payload = SignUpPayloadSchema.parse(req.body);
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      res.status(500).json({ error: 'Server configuration error' });
      return;
    }

    const supabase = createServerClient(supabaseUrl, supabaseKey);

    // Create auth user
    const { data: authData, error: authError } =
      await supabase.auth.admin.createUser({
        email: payload.email,
        password: payload.password,
        email_confirm: true,
      });

    if (authError || !authData.user) {
      res
        .status(400)
        .json({ error: 'Failed to create user', details: authError });
      return;
    }

    // Create profile (requires company_id - for now, we'll need to handle this)
    // TODO: Handle company selection or default company
    res
      .status(501)
      .json({ error: 'Signup requires company_id - not yet implemented' });
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      res.status(400).json({ error: 'Invalid request', details: error });
      return;
    }
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Failed to sign up' });
  }
});

// Get current user
router.get(
  '/me',
  authenticate,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', req.user!.id)
        .single();

      res.json(profile);
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ error: 'Failed to get profile' });
    }
  }
);

export { router as authRouter };
