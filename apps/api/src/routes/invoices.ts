import { Router, Response } from 'express';
import { createServerClient } from '@gonjiu/supabase';
import { UpdateInvoiceSchema } from '@gonjiu/types';
import {
  authenticate,
  requireRole,
  AuthenticatedRequest,
} from '../middleware/auth';

const router: Router = Router();

// Get user's invoices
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

      const { data: invoices, error } = await supabase
        .from('invoices')
        .select('*, subscriptions(*, prices(*, products(*)))')
        .eq('subscriptions.profile_id', profileId)
        .order('due_date', { ascending: false })
        .limit(100);

      if (error) {
        console.error('Get invoices error:', error);
        res.status(500).json({ error: 'Failed to get invoices' });
        return;
      }

      res.json(invoices);
    } catch (error) {
      console.error('Get invoices error:', error);
      res.status(500).json({ error: 'Failed to get invoices' });
    }
  }
);

// Get single invoice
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

      const { data: invoice, error } = await supabase
        .from('invoices')
        .select('*, subscriptions(*, prices(*, products(*)))')
        .eq('id', id)
        .single();

      if (error || !invoice) {
        res.status(404).json({ error: 'Invoice not found' });
        return;
      }

      // Check access (user, guardian, or admin)
      const profileId = invoice.subscriptions.profile_id;
      if (req.user!.role !== 'admin' && req.user!.id !== profileId) {
        // Check if user is guardian
        const { data: guardian } = await supabase
          .from('profile_guardians')
          .select('id')
          .eq('guardian_id', req.user!.id)
          .eq('student_id', profileId)
          .single();

        if (!guardian) {
          res.status(403).json({ error: 'Forbidden' });
          return;
        }
      }

      res.json(invoice);
    } catch (error) {
      console.error('Get invoice error:', error);
      res.status(500).json({ error: 'Failed to get invoice' });
    }
  }
);

// Update invoice (admin or guardian for payment confirmation)
router.patch(
  '/:id',
  authenticate,
  requireRole('admin', 'guardian'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const payload = UpdateInvoiceSchema.parse(req.body);
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Get invoice to check access
      const { data: invoice } = await supabase
        .from('invoices')
        .select('*, subscriptions!inner(profile_id)')
        .eq('id', id)
        .single();

      if (!invoice) {
        res.status(404).json({ error: 'Invoice not found' });
        return;
      }

      // Check access
      const profileId = invoice.subscriptions.profile_id;
      if (req.user!.role === 'guardian') {
        const { data: guardian } = await supabase
          .from('profile_guardians')
          .select('id')
          .eq('guardian_id', req.user!.id)
          .eq('student_id', profileId)
          .single();

        if (!guardian) {
          res.status(403).json({ error: 'Forbidden' });
          return;
        }

        // Guardians can only update payment info, not status
        if (payload.status && payload.status !== invoice.status) {
          res
            .status(403)
            .json({ error: 'Guardians cannot change invoice status' });
          return;
        }
      }

      // Update invoice
      const updateData: any = {};
      if (payload.status) updateData.status = payload.status;
      if (payload.paid_at) updateData.paid_at = payload.paid_at;
      if (payload.payment_method)
        updateData.payment_method = payload.payment_method;
      if (payload.pix_key) updateData.pix_key = payload.pix_key;

      // If marking as paid, set paid_at if not provided
      if (payload.status === 'paid' && !payload.paid_at) {
        updateData.paid_at = new Date().toISOString();
      }

      const { data: updatedInvoice, error } = await supabase
        .from('invoices')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Update invoice error:', error);
        res.status(500).json({ error: 'Failed to update invoice' });
        return;
      }

      // If invoice is paid, update subscription status
      if (payload.status === 'paid') {
        await supabase
          .from('subscriptions')
          .update({ status: 'active' })
          .eq('id', invoice.subscription_id);
      }

      res.json(updatedInvoice);
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ error: 'Invalid request', details: error });
        return;
      }
      console.error('Update invoice error:', error);
      res.status(500).json({ error: 'Failed to update invoice' });
    }
  }
);

export { router as invoicesRouter };
