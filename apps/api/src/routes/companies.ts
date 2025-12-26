import { Router, Response } from 'express';
import { createServerClient } from '@gonjiu/supabase';
import {
  authenticate,
  requireRole,
  AuthenticatedRequest,
} from '../middleware/auth';

const router: Router = Router();

// Get company (for authenticated user)
router.get(
  '/',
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

      const { data: company, error } = await supabase
        .from('companies')
        .select('*')
        .eq('id', req.user!.company_id)
        .single();

      if (error || !company) {
        res.status(404).json({ error: 'Company not found' });
        return;
      }

      res.json(company);
    } catch (error) {
      console.error('Get company error:', error);
      res.status(500).json({ error: 'Failed to get company' });
    }
  }
);

// Update company (admin only)
router.patch(
  '/',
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

      // Build update object (only allowed fields)
      const updateData: {
        name?: string;
        pix_key?: string;
        logo_url?: string | null;
        notification_email?: string | null;
        notification_phone?: string | null;
        payment_notifications_enabled?: boolean;
        email_notifications_enabled?: boolean;
      } = {};

      if (req.body.name !== undefined) {
        if (
          typeof req.body.name !== 'string' ||
          req.body.name.trim().length === 0
        ) {
          res.status(400).json({ error: 'Name must be a non-empty string' });
          return;
        }
        updateData.name = req.body.name.trim();
      }

      if (req.body.pix_key !== undefined) {
        if (req.body.pix_key === null || req.body.pix_key === '') {
          updateData.pix_key = null;
        } else if (typeof req.body.pix_key !== 'string') {
          res.status(400).json({ error: 'pix_key must be a string or null' });
          return;
        } else {
          updateData.pix_key = req.body.pix_key.trim();
        }
      }

      if (req.body.logo_url !== undefined) {
        if (req.body.logo_url === null || req.body.logo_url === '') {
          updateData.logo_url = null;
        } else if (typeof req.body.logo_url !== 'string') {
          res
            .status(400)
            .json({ error: 'logo_url must be a valid URL string or null' });
          return;
        } else {
          // Basic URL validation
          try {
            new URL(req.body.logo_url);
            updateData.logo_url = req.body.logo_url.trim();
          } catch {
            res.status(400).json({ error: 'logo_url must be a valid URL' });
            return;
          }
        }
      }

      if (req.body.notification_email !== undefined) {
        if (
          req.body.notification_email === null ||
          req.body.notification_email === ''
        ) {
          updateData.notification_email = null;
        } else if (typeof req.body.notification_email !== 'string') {
          res
            .status(400)
            .json({ error: 'notification_email must be a string or null' });
          return;
        } else {
          // Basic email validation
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(req.body.notification_email)) {
            res
              .status(400)
              .json({ error: 'notification_email must be a valid email' });
            return;
          }
          updateData.notification_email =
            req.body.notification_email.trim() || null;
        }
      }

      if (req.body.notification_phone !== undefined) {
        if (
          req.body.notification_phone === null ||
          req.body.notification_phone === ''
        ) {
          updateData.notification_phone = null;
        } else if (typeof req.body.notification_phone !== 'string') {
          res
            .status(400)
            .json({ error: 'notification_phone must be a string or null' });
          return;
        } else {
          updateData.notification_phone = req.body.notification_phone.trim();
        }
      }

      if (req.body.payment_notifications_enabled !== undefined) {
        if (typeof req.body.payment_notifications_enabled !== 'boolean') {
          res
            .status(400)
            .json({ error: 'payment_notifications_enabled must be a boolean' });
          return;
        }
        updateData.payment_notifications_enabled =
          req.body.payment_notifications_enabled;
      }

      if (req.body.email_notifications_enabled !== undefined) {
        if (typeof req.body.email_notifications_enabled !== 'boolean') {
          res
            .status(400)
            .json({ error: 'email_notifications_enabled must be a boolean' });
          return;
        }
        updateData.email_notifications_enabled =
          req.body.email_notifications_enabled;
      }

      if (Object.keys(updateData).length === 0) {
        res.status(400).json({ error: 'No valid fields to update' });
        return;
      }

      const { data: company, error } = await supabase
        .from('companies')
        .update(updateData)
        .eq('id', req.user!.company_id)
        .select()
        .single();

      if (error) {
        console.error('Update company error:', error);
        res.status(500).json({ error: 'Failed to update company' });
        return;
      }

      res.json(company);
    } catch (error) {
      console.error('Update company error:', error);
      res.status(500).json({ error: 'Failed to update company' });
    }
  }
);

export { router as companiesRouter };
