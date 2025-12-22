import { Router, Response, Request } from 'express';
import multer from 'multer';
import { createServerClient } from '@gonjiu/supabase';
import {
  authenticate,
  requireRole,
  AuthenticatedRequest,
} from '../middleware/auth';

// Extend Request to include file from multer
interface UploadRequest extends AuthenticatedRequest {
  file?: Express.Multer.File;
}

const router: Router = Router();

// Configure multer for memory storage (we'll upload directly to Supabase)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max
  },
  fileFilter: (
    _req: Request,
    file: Express.Multer.File,
    cb: multer.FileFilterCallback
  ) => {
    // Accept only images
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// Upload avatar (for profiles)
router.post(
  '/avatar',
  authenticate,
  upload.single('avatar'),
  async (req: UploadRequest, res: Response): Promise<void> => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No file uploaded' });
        return;
      }

      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Generate unique filename
      const fileExt = req.file.originalname.split('.').pop();
      const fileName = `${req.user!.id}/${Date.now()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('gonjiu-assets')
        .upload(filePath, req.file.buffer, {
          contentType: req.file.mimetype,
          upsert: false, // Don't overwrite existing files
        });

      if (uploadError) {
        console.error('Supabase storage upload error:', uploadError);
        res.status(500).json({ error: 'Failed to upload image' });
        return;
      }

      // Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from('gonjiu-assets').getPublicUrl(filePath);

      // Update profile with avatar URL
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl } as any) // Type assertion until Supabase types are regenerated
        .eq('id', req.user!.id);

      if (updateError) {
        console.error('Update profile error:', updateError);
        // Try to delete uploaded file
        await supabase.storage.from('gonjiu-assets').remove([filePath]);
        res.status(500).json({ error: 'Failed to update profile' });
        return;
      }

      res.json({
        success: true,
        url: publicUrl,
        path: filePath,
      });
    } catch (error) {
      console.error('Upload avatar error:', error);
      res.status(500).json({ error: 'Failed to upload avatar' });
    }
  }
);

// Upload company logo (admin only)
router.post(
  '/logo',
  authenticate,
  requireRole('admin'),
  upload.single('logo'),
  async (req: UploadRequest, res: Response): Promise<void> => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No file uploaded' });
        return;
      }

      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Generate unique filename
      const fileExt = req.file.originalname.split('.').pop();
      const fileName = `${req.user!.company_id}/${Date.now()}.${fileExt}`;
      const filePath = `logos/${fileName}`;

      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('gonjiu-assets')
        .upload(filePath, req.file.buffer, {
          contentType: req.file.mimetype,
          upsert: false,
        });

      if (uploadError) {
        console.error('Supabase storage upload error:', uploadError);
        res.status(500).json({ error: 'Failed to upload image' });
        return;
      }

      // Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from('gonjiu-assets').getPublicUrl(filePath);

      // Update company with logo URL
      const { error: updateError } = await supabase
        .from('companies')
        .update({ logo_url: publicUrl } as any) // Type assertion until Supabase types are regenerated
        .eq('id', req.user!.company_id);

      if (updateError) {
        console.error('Update company error:', updateError);
        // Try to delete uploaded file
        await supabase.storage.from('gonjiu-assets').remove([filePath]);
        res.status(500).json({ error: 'Failed to update company' });
        return;
      }

      res.json({
        success: true,
        url: publicUrl,
        path: filePath,
      });
    } catch (error) {
      console.error('Upload logo error:', error);
      res.status(500).json({ error: 'Failed to upload logo' });
    }
  }
);

// Delete avatar (remove image and clear URL)
router.delete(
  '/avatar',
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

      // Get current avatar URL
      const { data: profile } = await supabase
        .from('profiles')
        .select('avatar_url')
        .eq('id', req.user!.id)
        .single();

      const profileData = profile as { avatar_url?: string | null } | null;
      if (profileData?.avatar_url) {
        // Extract path from URL
        const url = new URL(profileData.avatar_url);
        const pathParts = url.pathname.split('/');
        const bucketIndex = pathParts.findIndex((p) => p === 'gonjiu-assets');
        if (bucketIndex !== -1) {
          const filePath = pathParts.slice(bucketIndex + 1).join('/');
          // Delete from storage
          await supabase.storage.from('gonjiu-assets').remove([filePath]);
        }
      }

      // Clear avatar URL
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: null } as any) // Type assertion until Supabase types are regenerated
        .eq('id', req.user!.id);

      if (updateError) {
        console.error('Update profile error:', updateError);
        res.status(500).json({ error: 'Failed to remove avatar' });
        return;
      }

      res.json({ success: true });
    } catch (error) {
      console.error('Delete avatar error:', error);
      res.status(500).json({ error: 'Failed to delete avatar' });
    }
  }
);

// Delete company logo (admin only)
router.delete(
  '/logo',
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

      // Get current logo URL
      const { data: company } = await supabase
        .from('companies')
        .select('logo_url')
        .eq('id', req.user!.company_id)
        .single();

      const companyData = company as { logo_url?: string | null } | null;
      if (companyData?.logo_url) {
        // Extract path from URL
        const url = new URL(companyData.logo_url);
        const pathParts = url.pathname.split('/');
        const bucketIndex = pathParts.findIndex((p) => p === 'gonjiu-assets');
        if (bucketIndex !== -1) {
          const filePath = pathParts.slice(bucketIndex + 1).join('/');
          // Delete from storage
          await supabase.storage.from('gonjiu-assets').remove([filePath]);
        }
      }

      // Clear logo URL
      const { error: updateError } = await supabase
        .from('companies')
        .update({ logo_url: null } as any) // Type assertion until Supabase types are regenerated
        .eq('id', req.user!.company_id);

      if (updateError) {
        console.error('Update company error:', updateError);
        res.status(500).json({ error: 'Failed to remove logo' });
        return;
      }

      res.json({ success: true });
    } catch (error) {
      console.error('Delete logo error:', error);
      res.status(500).json({ error: 'Failed to delete logo' });
    }
  }
);

export { router as uploadRouter };
