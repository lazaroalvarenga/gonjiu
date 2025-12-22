import { Router, Response } from 'express';
import { createServerClient } from '@gonjiu/supabase';
import { authenticate, AuthenticatedRequest } from '../middleware/auth';
import {
  sendInvoiceReminderEmail,
  sendClassReminderEmail,
  sendGraduationNotificationEmail,
} from '../services/email';
import { sendPushToUser, sendPushToUsers } from '../services/pushNotifications';

const router: Router = Router();

// Register push token
router.post(
  '/register-token',
  authenticate,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { token } = req.body;
      const userId = req.user!.id;

      if (!token) {
        res.status(400).json({ error: 'Token is required' });
        return;
      }

      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Check if token already exists (using raw query since types may not be updated yet)
      const { data: existingToken } = await (supabase
        .from('push_tokens' as any)
        .select('id')
        .eq('token', token)
        .single() as any);

      if (existingToken) {
        // Update last_used_at
        await (supabase
          .from('push_tokens' as any)
          .update({ last_used_at: new Date().toISOString() })
          .eq('id', existingToken.id) as any);
      } else {
        // Insert new token
        const { error: insertError } = await (supabase
          .from('push_tokens' as any)
          .insert({
            profile_id: userId,
            token,
            device_type: null, // Can be detected from token format if needed
            last_used_at: new Date().toISOString(),
          } as any) as any);

        if (insertError) {
          console.error('Error storing push token:', insertError);
          // Don't fail the request, just log
        }
      }

      res.json({ success: true });
    } catch (error) {
      console.error('Register push token error:', error);
      res.status(500).json({ error: 'Failed to register push token' });
    }
  }
);

// Get notification preferences
router.get(
  '/preferences',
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

      // Get user profile (you can add notification preferences columns later)
      const { data: profile } = await supabase
        .from('profiles')
        .select('id, email, full_name')
        .eq('id', userId)
        .single();

      if (!profile) {
        res.status(404).json({ error: 'Profile not found' });
        return;
      }

      // Default preferences (can be stored in database later)
      res.json({
        pushEnabled: true,
        emailEnabled: true,
        invoiceReminders: true,
        classReminders: true,
        graduationNotifications: true,
      });
    } catch (error) {
      console.error('Get notification preferences error:', error);
      res.status(500).json({ error: 'Failed to get notification preferences' });
    }
  }
);

// Update notification preferences
router.patch(
  '/preferences',
  authenticate,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user!.id;
      const preferences = req.body;

      // TODO: Store preferences in database
      // For MVP, we'll just return success
      console.log(
        `Updating notification preferences for user ${userId}:`,
        preferences
      );

      res.json({ success: true });
    } catch (error) {
      console.error('Update notification preferences error:', error);
      res
        .status(500)
        .json({ error: 'Failed to update notification preferences' });
    }
  }
);

// Send notification (admin/system use)
router.post(
  '/send',
  authenticate,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { type, userId, title, body, data } = req.body;

      if (!type || !userId || !title || !body) {
        res.status(400).json({
          error: 'type, userId, title, and body are required',
        });
        return;
      }

      // Get user's push tokens
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      const { data: tokens } = await (supabase
        .from('push_tokens' as any)
        .select('token')
        .eq('profile_id', userId) as any);

      if (!tokens || tokens.length === 0) {
        res.json({
          success: false,
          message: 'User has no registered push tokens',
        });
        return;
      }

      // Send push notification to all user's devices
      const pushTokens = (tokens as Array<{ token: string }>).map(
        (t) => t.token
      );
      try {
        await sendPushToUsers(pushTokens, title, body, data);
        res.json({ success: true, message: 'Push notification sent' });
      } catch (error) {
        console.error('Error sending push notification:', error);
        res.status(500).json({
          success: false,
          error: 'Failed to send push notification',
        });
      }
    } catch (error) {
      console.error('Send notification error:', error);
      res.status(500).json({ error: 'Failed to send notification' });
    }
  }
);

// Send invoice reminder (internal use, called by worker)
router.post(
  '/send-invoice-reminder',
  async (req: Request, res: Response): Promise<void> => {
    try {
      const body = req.body as any;
      const { email, invoiceAmount, dueDate, fullName, daysUntilDue } = body;

      if (!email || invoiceAmount === undefined || !dueDate) {
        res.status(400).json({
          error: 'email, invoiceAmount, and dueDate are required',
        });
        return;
      }

      const result = await sendInvoiceReminderEmail(
        email,
        invoiceAmount,
        dueDate,
        fullName,
        daysUntilDue
      );

      if (!result.success) {
        res.status(500).json({ error: result.error });
        return;
      }

      res.json({ success: true });
    } catch (error) {
      console.error('Send invoice reminder error:', error);
      res.status(500).json({ error: 'Failed to send invoice reminder' });
    }
  }
);

// Send class reminder (internal use, called by worker)
router.post(
  '/send-class-reminder',
  async (req: Request, res: Response): Promise<void> => {
    try {
      const body = req.body as any;
      const { email, className, classDate, classTime, fullName } = body;

      if (!email || !className || !classDate || !classTime) {
        res.status(400).json({
          error: 'email, className, classDate, and classTime are required',
        });
        return;
      }

      const result = await sendClassReminderEmail(
        email,
        className,
        classDate,
        classTime,
        fullName
      );

      if (!result.success) {
        res.status(500).json({ error: result.error });
        return;
      }

      res.json({ success: true });
    } catch (error) {
      console.error('Send class reminder error:', error);
      res.status(500).json({ error: 'Failed to send class reminder' });
    }
  }
);

// Send graduation notification (internal use)
router.post(
  '/send-graduation-notification',
  async (req: Request, res: Response): Promise<void> => {
    try {
      const body = req.body as any;
      const { email, graduationLevel, fullName, isGuardian, studentName } =
        body;

      if (!email || !graduationLevel) {
        res.status(400).json({
          error: 'email and graduationLevel are required',
        });
        return;
      }

      const result = await sendGraduationNotificationEmail(
        email,
        graduationLevel,
        fullName,
        isGuardian || false,
        studentName
      );

      if (!result.success) {
        res.status(500).json({ error: result.error });
        return;
      }

      res.json({ success: true });
    } catch (error) {
      console.error('Send graduation notification error:', error);
      res.status(500).json({ error: 'Failed to send graduation notification' });
    }
  }
);

export { router as notificationsRouter };
