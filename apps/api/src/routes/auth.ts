import { Router, Request, Response } from 'express';
import { createServerClient } from '@gonjiu/supabase';
import {
  CheckEmailPayloadSchema,
  SendOTPPayloadSchema,
  VerifyOTPPayloadSchema,
} from '@gonjiu/types';
import { authenticate, AuthenticatedRequest } from '../middleware/auth';
import { sendOTPEmail } from '../services/email';
import { randomBytes, randomInt } from 'crypto';
import jwt from 'jsonwebtoken';

const router: Router = Router();

// Send OTP code (replaces login with password)
router.post('/send-otp', async (req: Request, res: Response): Promise<void> => {
  try {
    const payload = SendOTPPayloadSchema.parse(req.body);
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      res.status(500).json({ error: 'Server configuration error' });
      return;
    }

    const supabase = createServerClient(supabaseUrl, supabaseKey);

    // Check if user exists
    const { data: profile } = await supabase
      .from('profiles')
      .select('id, email, full_name')
      .eq('email', payload.email)
      .maybeSingle();

    // Always return success (security: don't reveal if email exists)
    if (!profile) {
      res.json({
        success: true,
        message: 'Se o email existir, um código foi enviado.',
      });
      return;
    }

    // Generate 6-digit OTP code
    const code = randomInt(100000, 999999).toString();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10); // Expires in 10 minutes

    // Invalidate any existing unused OTPs for this user
    await (supabase
      .from('otp_codes' as any)
      .update({ used_at: new Date().toISOString() })
      .eq('user_id', profile.id)
      .is('used_at', null) as any);

    // Store new OTP code
    const { error: otpError } = await (supabase
      .from('otp_codes' as any)
      .insert({
        user_id: profile.id,
        email: payload.email,
        code,
        type: 'login',
        expires_at: expiresAt.toISOString(),
      }) as any);

    if (otpError) {
      console.error('Error storing OTP:', otpError);
      // Still return success for security
      res.json({
        success: true,
        message: 'Se o email existir, um código foi enviado.',
      });
      return;
    }

    // Send OTP email
    const emailResult = await sendOTPEmail(
      payload.email,
      code,
      profile.full_name
    );

    if (!emailResult.success) {
      console.error('Error sending OTP email:', emailResult.error);
      // Still return success for security
    }

    // Always return success (security best practice)
    res.json({
      success: true,
      message: 'Se o email existir, um código foi enviado.',
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      res.status(400).json({ error: 'Invalid request', details: error });
      return;
    }
    console.error('Send OTP error:', error);
    res.status(500).json({ error: 'Failed to send OTP' });
  }
});

// Verify OTP and login
router.post(
  '/verify-otp',
  async (req: Request, res: Response): Promise<void> => {
    try {
      const payload = VerifyOTPPayloadSchema.parse(req.body);
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Find valid OTP code
      // TODO: Regenerate Supabase types after migration
      const { data: otpData, error: otpError } = await (supabase
        .from('otp_codes' as any)
        .select('user_id, email, expires_at, used_at')
        .eq('email', payload.email)
        .eq('code', payload.code)
        .is('used_at', null)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle() as any);

      if (otpError || !otpData) {
        res.status(400).json({ error: 'Código inválido' });
        return;
      }

      // Check if code is expired
      const expiresAt = new Date(otpData.expires_at);
      if (expiresAt < new Date()) {
        res.status(400).json({ error: 'Código expirado' });
        return;
      }

      // Check if code was already used
      if (otpData.used_at) {
        res.status(400).json({ error: 'Código já foi utilizado' });
        return;
      }

      const userId = otpData.user_id;

      // Mark OTP as used
      await (supabase
        .from('otp_codes' as any)
        .update({ used_at: new Date().toISOString() })
        .eq('user_id', userId)
        .eq('code', payload.code) as any);

      // Get user profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('id, email, role, company_id, full_name')
        .eq('id', userId)
        .single();

      if (!profile) {
        res.status(404).json({ error: 'Perfil não encontrado' });
        return;
      }

      // Create a session using Supabase Admin API
      // Generate a recovery link and then verify it to get tokens
      const { data: linkData, error: linkError } =
        await supabase.auth.admin.generateLink({
          type: 'recovery',
          email: payload.email,
        });

      if (linkError || !linkData?.properties?.action_link) {
        console.error('Error generating recovery link:', linkError);
        res.status(500).json({ error: 'Erro ao criar sessão' });
        return;
      }

      // Extract token from the verification link
      // Format: https://.../auth/v1/verify?token=xxx&type=recovery
      const actionLink = linkData.properties.action_link;
      const linkUrl = new URL(actionLink);
      const token = linkUrl.searchParams.get('token');

      if (!token) {
        console.error('No token found in recovery link');
        res.status(500).json({ error: 'Erro ao criar sessão' });
        return;
      }

      // Verify the token by calling the verify endpoint
      // This will return tokens in the response or redirect with tokens in hash
      try {
        const verifyResponse = await fetch(actionLink, {
          method: 'GET',
          headers: {
            apikey: supabaseKey,
            'Content-Type': 'application/json',
          },
          redirect: 'manual', // Don't follow redirects automatically
        });

        // Check if there's a redirect with tokens in the location header
        const location = verifyResponse.headers.get('location');
        if (location) {
          const redirectUrl = new URL(location);
          const hash = redirectUrl.hash.substring(1);
          const hashParams = new URLSearchParams(hash);
          const accessToken = hashParams.get('access_token');
          const refreshToken = hashParams.get('refresh_token');

          if (accessToken && refreshToken) {
            res.json({
              success: true,
              user: profile,
              access_token: accessToken,
              refresh_token: refreshToken,
            });
            return;
          }
        }

        // If no redirect, check response body for tokens
        const verifyData = (await verifyResponse.json().catch(() => null)) as {
          access_token?: string;
          refresh_token?: string;
        } | null;
        if (verifyData?.access_token && verifyData?.refresh_token) {
          res.json({
            success: true,
            user: profile,
            access_token: verifyData.access_token,
            refresh_token: verifyData.refresh_token,
          });
          return;
        }

        console.error('Could not extract tokens from verify response');
        console.error('Status:', verifyResponse.status);
        console.error('Location:', location);
        console.error('Response data:', verifyData);
        res.status(500).json({ error: 'Erro ao criar sessão' });
      } catch (verifyError) {
        console.error('Error verifying recovery link:', verifyError);
        res.status(500).json({ error: 'Erro ao criar sessão' });
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ error: 'Invalid request', details: error });
        return;
      }
      console.error('Verify OTP error:', error);
      res.status(500).json({ error: 'Failed to verify OTP' });
    }
  }
);

// Check email (simplified - only checks if user exists)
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

      // Normalize email to lowercase for comparison
      const normalizedEmail = payload.email.toLowerCase().trim();

      // Check if user exists in profiles table
      // Use ilike for case-insensitive matching (PostgreSQL)
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, full_name')
        .ilike('email', normalizedEmail)
        .maybeSingle();

      if (profileError) {
        console.error('Profile query error:', profileError);
      }

      // If profile exists, user exists
      if (profile) {
        res.json({
          exists: true,
          full_name: profile.full_name,
        });
        return;
      }

      res.json({ exists: false });
    } catch (error) {
      res.status(500).json({ error: 'Erro ao verificar e-mail' });
    }
  }
);

// DEPRECATED ENDPOINTS REMOVED:
// - /create-password (no longer used - OTP only)
// - /signup (users created by admin)
// - /send-password-setup (no longer used - OTP only)
// - /set-password-with-token (no longer used - OTP only)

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

// Logout
router.post(
  '/logout',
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

      // Invalidate the user's session using Admin API
      const { error: signOutError } = await supabase.auth.admin.signOut(
        req.user!.id
      );

      if (signOutError) {
        console.error('Supabase logout error:', signOutError);
        // Continue with logout even if Supabase call fails
      }

      res.json({ success: true, message: 'Logged out successfully' });
    } catch (error) {
      console.error('Logout error:', error);
      res.status(500).json({ error: 'Failed to logout' });
    }
  }
);

export { router as authRouter };
