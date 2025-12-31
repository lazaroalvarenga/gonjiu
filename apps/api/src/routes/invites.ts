import { Router, Response, Request } from 'express';
import { createServerClient } from '@gonjiu/supabase';
import { randomBytes } from 'crypto';
import bcrypt from 'bcrypt';
import {
  CreateInviteSchema,
  InviteResponse,
  RegisterViaInviteSchema,
} from '@gonjiu/types';
import {
  authenticate,
  requireRole,
  AuthenticatedRequest,
} from '../middleware/auth';

const router: Router = Router();

// Generate a unique invite code
function generateInviteCode(): string {
  // Generate a short, URL-friendly code (8 characters)
  return randomBytes(4).toString('hex').toUpperCase();
}

// Create individual invite
router.post(
  '/',
  authenticate,
  requireRole('admin', 'guardian'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const payload = CreateInviteSchema.parse(req.body);
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      const code = generateInviteCode();
      const expiresAt = payload.is_public
        ? null
        : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days from now

      const { data: invite, error } = await supabase
        .from('invites')
        .insert({
          company_id: req.user!.company_id,
          creator_id: req.user!.id,
          code,
          is_public: payload.is_public || false,
          invite_type: payload.invite_type || 'student',
          student_email: payload.student_email || null,
          student_phone: payload.student_phone || null,
          student_id: payload.student_id || null,
          expires_at: expiresAt?.toISOString() || null,
          status: payload.is_public ? 'active' : 'pending',
          ip_address: (req as any).ip || null,
          user_agent: req.get('user-agent') || null,
        })
        .select()
        .single();

      if (error || !invite) {
        console.error('Create invite error:', error);
        res.status(500).json({ error: 'Failed to create invite' });
        return;
      }

      const baseUrl = process.env.APP_URL || 'http://localhost:8081';
      const inviteUrl = `${baseUrl}/invite/${code}`;

      const response: InviteResponse = {
        invite_code: (invite as any).code,
        invite_url: inviteUrl,
        expires_at: (invite as any).expires_at,
        is_public: (invite as any).is_public,
      };

      res.json(response);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res
          .status(400)
          .json({ error: 'Invalid request data', details: error.errors });
        return;
      }
      console.error('Create invite error:', error);
      res.status(500).json({ error: 'Failed to create invite' });
    }
  }
);

// Get or create public invite for company
router.get(
  '/public',
  authenticate,
  requireRole('admin', 'guardian'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Check if public invite exists
      const { data: existingInvite } = await supabase
        .from('invites')
        .select('*')
        .eq('company_id', req.user!.company_id)
        .eq('is_public', true)
        .eq('status', 'active')
        .maybeSingle();

      if (existingInvite) {
        const baseUrl = process.env.APP_URL || 'http://localhost:8081';
        const invite = existingInvite as any;
        const inviteUrl = `${baseUrl}/invite/${invite.code}`;

        // Get analytics
        const { count } = await supabase
          .from('invite_analytics')
          .select('*', { count: 'exact', head: true })
          .eq('invite_id', invite.id);

        const response: InviteResponse = {
          invite_code: invite.code,
          invite_url: inviteUrl,
          expires_at: null,
          is_public: true,
        };

        res.json(response);
        return;
      }

      // Create new public invite - sempre para aluno (mas pode gerar leads temporariamente)
      const code = generateInviteCode();
      const { data: invite, error } = await supabase
        .from('invites')
        .insert({
          company_id: req.user!.company_id,
          creator_id: req.user!.id,
          code,
          is_public: true,
          invite_type: 'student', // Link público também é para alunos, mas pode gerar leads até aprovação
          expires_at: null,
          status: 'active',
          ip_address: (req as any).ip || null,
          user_agent: req.get('user-agent') || null,
        })
        .select()
        .single();

      if (error || !invite) {
        console.error('Create public invite error:', error);
        res.status(500).json({ error: 'Failed to create public invite' });
        return;
      }

      const baseUrl = process.env.APP_URL || 'http://localhost:8081';
      const inviteData = invite as any;
      const inviteUrl = `${baseUrl}/invite/${code}`;

      const response: InviteResponse = {
        invite_code: inviteData.code,
        invite_url: inviteUrl,
        expires_at: null,
        is_public: true,
      };

      res.json(response);
    } catch (error) {
      console.error('Get public invite error:', error);
      res.status(500).json({ error: 'Failed to get public invite' });
    }
  }
);

// Get invite details (for validation before registration)
router.get('/:code', async (req: Request, res: Response): Promise<void> => {
  try {
    const { code } = req.params;
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      res.status(500).json({ error: 'Server configuration error' });
      return;
    }

    const supabase = createServerClient(supabaseUrl, supabaseKey);

    const { data: invite, error } = await supabase
      .from('invites')
      .select('*, companies(name)')
      .eq('code', code.toUpperCase())
      .single();

    if (error || !invite) {
      res.status(404).json({ error: 'Invite not found' });
      return;
    }

    const inviteData = invite as any;

    // Check if expired (for individual invites)
    if (!inviteData.is_public && inviteData.expires_at) {
      const expiresAt = new Date(inviteData.expires_at);
      if (expiresAt < new Date()) {
        // Update status to expired
        await supabase
          .from('invites')
          .update({ status: 'expired' })
          .eq('id', inviteData.id);
        res.status(400).json({ error: 'Invite expired' });
        return;
      }
    }

    // Check if already used (for individual invites)
    if (!inviteData.is_public && inviteData.status === 'used') {
      res.status(400).json({ error: 'Invite already used' });
      return;
    }

    res.json({
      valid: true,
      company_name: inviteData.companies?.name || 'Academia',
      invite_type: inviteData.invite_type,
      is_public: inviteData.is_public,
    });
  } catch (error) {
    console.error('Get invite error:', error);
    res.status(500).json({ error: 'Failed to get invite' });
  }
});

// Register via invite code
router.post(
  '/:code/register',
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { code } = req.params;
      const payload = RegisterViaInviteSchema.parse(req.body);
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Validate invite
      const { data: invite, error: inviteError } = await supabase
        .from('invites')
        .select('*')
        .eq('code', code.toUpperCase())
        .single();

      if (inviteError || !invite) {
        res.status(404).json({ error: 'Invite not found' });
        return;
      }

      const inviteData = invite as any;

      // Check if expired (for individual invites)
      if (!inviteData.is_public && inviteData.expires_at) {
        const expiresAt = new Date(inviteData.expires_at);
        if (expiresAt < new Date()) {
          res.status(400).json({ error: 'Invite expired' });
          return;
        }
      }

      // Check if already used (for individual invites)
      if (!inviteData.is_public && inviteData.status === 'used') {
        res.status(400).json({ error: 'Invite already used' });
        return;
      }

      // Normalize email to lowercase for consistent storage
      const normalizedEmail = payload.email.toLowerCase().trim();

      // Check if email already exists in this company
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('id')
        .ilike('email', normalizedEmail)
        .eq('company_id', inviteData.company_id)
        .maybeSingle();

      if (existingProfile) {
        res.status(400).json({ error: 'Email already registered' });
        return;
      }

      // Hash password
      const passwordHash = await bcrypt.hash(payload.password, 10);

      // Create auth user first
      const { data: authUser, error: authError } =
        await supabase.auth.admin.createUser({
          email: normalizedEmail,
          password: payload.password,
          email_confirm: true, // Auto-confirm email for invites
        });

      if (authError || !authUser.user) {
        console.error('Create auth user error:', authError);
        res.status(500).json({ error: 'Failed to create account' });
        return;
      }

      // Create profile with pending status
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authUser.user.id,
          company_id: inviteData.company_id,
          role: 'student',
          full_name: payload.full_name,
          email: normalizedEmail,
          phone: payload.phone,
          birth_date: payload.birth_date,
          invited_by: inviteData.creator_id,
          invite_code: inviteData.code,
          status: 'pending',
          // is_lead será definido na aprovação (true se aprovado como lead, false se como aluno)
          is_lead: false,
        })
        .select()
        .single();

      if (profileError) {
        // Clean up auth user if profile creation fails
        await supabase.auth.admin.deleteUser(authUser.user.id);
        console.error('Create profile error:', profileError);
        res.status(500).json({ error: 'Failed to create profile' });
        return;
      }

      // Create pending registration
      const { data: registration, error: registrationError } = await supabase
        .from('pending_registrations')
        .insert({
          invite_id: inviteData.id,
          company_id: inviteData.company_id,
          full_name: payload.full_name,
          email: normalizedEmail,
          phone: payload.phone,
          birth_date: payload.birth_date,
          password_hash: passwordHash,
          cpf: payload.cpf || null,
          rg: payload.rg || null,
          address_street: payload.address_street || null,
          address_city: payload.address_city || null,
          address_state: payload.address_state || null,
          address_zip: payload.address_zip || null,
          emergency_contact_name: payload.emergency_contact_name || null,
          emergency_contact_phone: payload.emergency_contact_phone || null,
          medical_info: payload.medical_info || null,
          previous_experience: payload.previous_experience || null,
          goals: payload.goals || null,
          guardian_name: payload.guardian_name || null,
          guardian_email: payload.guardian_email || null,
          guardian_phone: payload.guardian_phone || null,
          guardian_cpf: payload.guardian_cpf || null,
          guardian_existing_id: payload.guardian_existing_id || null,
          registration_type: payload.registration_type,
          status: 'pending',
        })
        .select()
        .single();

      if (registrationError) {
        console.error('Create registration error:', registrationError);
        // Profile already created, but registration failed - this is ok, we can continue
      }

      // Track analytics
      await supabase.from('invite_analytics').insert({
        invite_id: inviteData.id,
        user_ip: (req as any).ip || null,
        user_agent: req.get('user-agent') || null,
        registered_at: new Date().toISOString(),
        registration_id: (registration as any)?.id || null,
      });

      // Update invite status if individual
      if (!inviteData.is_public) {
        await supabase
          .from('invites')
          .update({ status: 'used', used_at: new Date().toISOString() })
          .eq('id', inviteData.id);
      }

      res.json({
        success: true,
        message: 'Registration successful. Awaiting approval.',
        can_login: true,
        credentials: {
          email: payload.email,
          password: payload.password, // In production, consider not returning this
        },
      });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res
          .status(400)
          .json({ error: 'Invalid request data', details: error.errors });
        return;
      }
      console.error('Register error:', error);
      res.status(500).json({ error: 'Failed to register' });
    }
  }
);

export { router as invitesRouter };
