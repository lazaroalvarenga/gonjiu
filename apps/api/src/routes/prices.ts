import { Router, Response } from 'express';
import { createServerClient } from '@gonjiu/supabase';
import { CreatePriceSchema } from '@gonjiu/types';
import {
  authenticate,
  requireRole,
  AuthenticatedRequest,
} from '../middleware/auth';

const router: Router = Router();

// Get all prices for a product
router.get(
  '/product/:productId',
  authenticate,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { productId } = req.params;
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Verify product belongs to company
      const { data: product, error: productError } = await supabase
        .from('products')
        .select('id, company_id')
        .eq('id', productId)
        .eq('company_id', req.user!.company_id)
        .single();

      if (productError || !product) {
        res.status(404).json({ error: 'Product not found' });
        return;
      }

      const { data: prices, error } = await supabase
        .from('prices')
        .select('*')
        .eq('product_id', productId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Get prices error:', error);
        res.status(500).json({ error: 'Failed to get prices' });
        return;
      }

      res.json(prices);
    } catch (error) {
      console.error('Get prices error:', error);
      res.status(500).json({ error: 'Failed to get prices' });
    }
  }
);

// Get single price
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

      // First get price to check product
      const { data: priceData, error: priceDataError } = await supabase
        .from('prices')
        .select('product_id')
        .eq('id', id)
        .single();

      if (priceDataError || !priceData) {
        res.status(404).json({ error: 'Price not found' });
        return;
      }

      // Verify product belongs to company
      const { data: product, error: productError } = await supabase
        .from('products')
        .select('company_id')
        .eq('id', priceData.product_id)
        .eq('company_id', req.user!.company_id)
        .single();

      if (productError || !product) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }

      // Get full price data
      const { data: price, error } = await supabase
        .from('prices')
        .select('*, products(*)')
        .eq('id', id)
        .single();

      if (error) {
        console.error('Get price error:', error);
        res.status(404).json({ error: 'Price not found' });
        return;
      }

      res.json(price);
    } catch (error) {
      console.error('Get price error:', error);
      res.status(500).json({ error: 'Failed to get price' });
    }
  }
);

// Create price (admin only)
router.post(
  '/',
  authenticate,
  requireRole('admin'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const payload = CreatePriceSchema.parse(req.body);

      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Verify product exists and belongs to company
      const { data: product, error: productError } = await supabase
        .from('products')
        .select('id, company_id')
        .eq('id', payload.product_id)
        .eq('company_id', req.user!.company_id)
        .single();

      if (productError || !product) {
        res.status(404).json({ error: 'Product not found' });
        return;
      }

      const { data: price, error } = await supabase
        .from('prices')
        .insert({
          product_id: payload.product_id,
          amount: payload.amount,
          currency: payload.currency || 'BRL',
          interval_type: payload.interval_type,
          active: payload.active !== undefined ? payload.active : true,
        })
        .select()
        .single();

      if (error) {
        console.error('Create price error:', error);
        res.status(500).json({ error: 'Failed to create price' });
        return;
      }

      res.status(201).json(price);
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ error: 'Invalid request', details: error });
        return;
      }
      console.error('Create price error:', error);
      res.status(500).json({ error: 'Failed to create price' });
    }
  }
);

// Update price (admin only)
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

      // Verify price exists and product belongs to company
      const { data: existingPrice, error: checkError } = await supabase
        .from('prices')
        .select('id, product_id, products!inner(company_id)')
        .eq('id', id)
        .single();

      if (checkError || !existingPrice) {
        res.status(404).json({ error: 'Price not found' });
        return;
      }

      // Type assertion for joined data
      const priceWithProduct = existingPrice as any;
      if (priceWithProduct.products?.company_id !== req.user!.company_id) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }

      // Build update object (only allowed fields)
      const updateData: {
        amount?: number;
        currency?: string;
        active?: boolean;
      } = {};

      if (req.body.amount !== undefined) {
        if (
          typeof req.body.amount !== 'number' ||
          !Number.isInteger(req.body.amount) ||
          req.body.amount <= 0
        ) {
          res.status(400).json({
            error: 'Amount must be a positive integer (in cents)',
          });
          return;
        }
        updateData.amount = req.body.amount;
      }

      if (req.body.currency !== undefined) {
        if (typeof req.body.currency !== 'string') {
          res.status(400).json({ error: 'Currency must be a string' });
          return;
        }
        updateData.currency = req.body.currency;
      }

      if (req.body.active !== undefined) {
        if (typeof req.body.active !== 'boolean') {
          res.status(400).json({ error: 'Active must be a boolean' });
          return;
        }
        updateData.active = req.body.active;
      }

      if (Object.keys(updateData).length === 0) {
        res.status(400).json({ error: 'No valid fields to update' });
        return;
      }

      const { data: price, error } = await supabase
        .from('prices')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Update price error:', error);
        res.status(500).json({ error: 'Failed to update price' });
        return;
      }

      res.json(price);
    } catch (error) {
      console.error('Update price error:', error);
      res.status(500).json({ error: 'Failed to update price' });
    }
  }
);

// Delete price (admin only)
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

      // Verify price exists and product belongs to company
      const { data: existingPrice, error: checkError } = await supabase
        .from('prices')
        .select('id, product_id, products!inner(company_id)')
        .eq('id', id)
        .single();

      if (checkError || !existingPrice) {
        res.status(404).json({ error: 'Price not found' });
        return;
      }

      // Type assertion for joined data
      const priceWithProduct = existingPrice as any;
      if (priceWithProduct.products?.company_id !== req.user!.company_id) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }

      // Check if price has active subscriptions
      const { data: subscriptions, error: subscriptionsError } = await supabase
        .from('subscriptions')
        .select('id')
        .eq('price_id', id)
        .in('status', ['active', 'past_due'])
        .limit(1);

      if (subscriptionsError) {
        console.error('Check subscriptions error:', subscriptionsError);
        res.status(500).json({ error: 'Failed to check price dependencies' });
        return;
      }

      if (subscriptions && subscriptions.length > 0) {
        res.status(400).json({
          error:
            'Cannot delete price with active subscriptions. Cancel subscriptions first.',
        });
        return;
      }

      const { error } = await supabase.from('prices').delete().eq('id', id);

      if (error) {
        console.error('Delete price error:', error);
        res.status(500).json({ error: 'Failed to delete price' });
        return;
      }

      res.json({ success: true, message: 'Price deleted successfully' });
    } catch (error) {
      console.error('Delete price error:', error);
      res.status(500).json({ error: 'Failed to delete price' });
    }
  }
);

export { router as pricesRouter };
