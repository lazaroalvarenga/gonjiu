import { Router, Response } from 'express';
import { createServerClient } from '@gonjiu/supabase';
import { CreateProductSchema } from '@gonjiu/types';
import {
  authenticate,
  requireRole,
  AuthenticatedRequest,
} from '../middleware/auth';

const router: Router = Router();

// Get all products for the company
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

      const { data: products, error } = await supabase
        .from('products')
        .select('*, prices(*)')
        .eq('company_id', req.user!.company_id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Get products error:', error);
        res.status(500).json({ error: 'Failed to get products' });
        return;
      }

      res.json(products);
    } catch (error) {
      console.error('Get products error:', error);
      res.status(500).json({ error: 'Failed to get products' });
    }
  }
);

// Get single product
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

      const { data: product, error } = await supabase
        .from('products')
        .select('*, prices(*)')
        .eq('id', id)
        .eq('company_id', req.user!.company_id)
        .single();

      if (error) {
        console.error('Get product error:', error);
        res.status(404).json({ error: 'Product not found' });
        return;
      }

      res.json(product);
    } catch (error) {
      console.error('Get product error:', error);
      res.status(500).json({ error: 'Failed to get product' });
    }
  }
);

// Create product (admin only)
router.post(
  '/',
  authenticate,
  requireRole('admin'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const payload = CreateProductSchema.parse({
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

      const { data: product, error } = await supabase
        .from('products')
        .insert({
          company_id: payload.company_id,
          name: payload.name,
          description: payload.description || null,
          active: payload.active !== undefined ? payload.active : true,
        })
        .select()
        .single();

      if (error) {
        console.error('Create product error:', error);
        res.status(500).json({ error: 'Failed to create product' });
        return;
      }

      res.status(201).json(product);
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ error: 'Invalid request', details: error });
        return;
      }
      console.error('Create product error:', error);
      res.status(500).json({ error: 'Failed to create product' });
    }
  }
);

// Update product (admin only)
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

      // Verify product exists and belongs to company
      const { data: existingProduct, error: checkError } = await supabase
        .from('products')
        .select('id')
        .eq('id', id)
        .eq('company_id', req.user!.company_id)
        .single();

      if (checkError || !existingProduct) {
        res.status(404).json({ error: 'Product not found' });
        return;
      }

      // Build update object (only allowed fields)
      const updateData: {
        name?: string;
        description?: string | null;
        active?: boolean;
      } = {};

      if (req.body.name !== undefined) {
        if (typeof req.body.name !== 'string' || req.body.name.length === 0) {
          res.status(400).json({ error: 'Name must be a non-empty string' });
          return;
        }
        updateData.name = req.body.name;
      }

      if (req.body.description !== undefined) {
        updateData.description =
          req.body.description === null || req.body.description === ''
            ? null
            : req.body.description;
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

      const { data: product, error } = await supabase
        .from('products')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Update product error:', error);
        res.status(500).json({ error: 'Failed to update product' });
        return;
      }

      res.json(product);
    } catch (error) {
      console.error('Update product error:', error);
      res.status(500).json({ error: 'Failed to update product' });
    }
  }
);

// Delete product (admin only)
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

      // Verify product exists and belongs to company
      const { data: existingProduct, error: checkError } = await supabase
        .from('products')
        .select('id')
        .eq('id', id)
        .eq('company_id', req.user!.company_id)
        .single();

      if (checkError || !existingProduct) {
        res.status(404).json({ error: 'Product not found' });
        return;
      }

      // Check if product has active prices
      const { data: prices, error: pricesError } = await supabase
        .from('prices')
        .select('id')
        .eq('product_id', id)
        .eq('active', true)
        .limit(1);

      if (pricesError) {
        console.error('Check prices error:', pricesError);
        res.status(500).json({ error: 'Failed to check product dependencies' });
        return;
      }

      if (prices && prices.length > 0) {
        res.status(400).json({
          error:
            'Cannot delete product with active prices. Deactivate prices first.',
        });
        return;
      }

      // Check if product has subscriptions (via prices)
      const { data: pricesList } = await supabase
        .from('prices')
        .select('id')
        .eq('product_id', id);

      if (pricesList && pricesList.length > 0) {
        const priceIds = pricesList.map((p) => p.id);
        const { data: subscriptions, error: subscriptionsError } =
          await supabase
            .from('subscriptions')
            .select('id')
            .in('price_id', priceIds)
            .limit(1);

        if (subscriptionsError) {
          console.error('Check subscriptions error:', subscriptionsError);
          res
            .status(500)
            .json({ error: 'Failed to check product dependencies' });
          return;
        }

        if (subscriptions && subscriptions.length > 0) {
          res.status(400).json({
            error:
              'Cannot delete product with active subscriptions. Cancel subscriptions first.',
          });
          return;
        }
      }

      if (subscriptionsError) {
        console.error('Check subscriptions error:', subscriptionsError);
        res.status(500).json({ error: 'Failed to check product dependencies' });
        return;
      }

      if (subscriptions && subscriptions.length > 0) {
        res.status(400).json({
          error:
            'Cannot delete product with active subscriptions. Cancel subscriptions first.',
        });
        return;
      }

      const { error } = await supabase.from('products').delete().eq('id', id);

      if (error) {
        console.error('Delete product error:', error);
        res.status(500).json({ error: 'Failed to delete product' });
        return;
      }

      res.json({ success: true, message: 'Product deleted successfully' });
    } catch (error) {
      console.error('Delete product error:', error);
      res.status(500).json({ error: 'Failed to delete product' });
    }
  }
);

export { router as productsRouter };
