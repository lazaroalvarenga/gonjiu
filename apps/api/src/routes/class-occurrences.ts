import { Router, Response } from 'express';
import { createServerClient } from '@gonjiu/supabase';
import { CreateClassOccurrenceSchema } from '@gonjiu/types';
import {
  authenticate,
  requireRole,
  AuthenticatedRequest,
} from '../middleware/auth';

const router: Router = Router();

// Get all class occurrences (with filters)
router.get(
  '/',
  authenticate,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const startDate = req.query.startDate as string | undefined;
      const endDate = req.query.endDate as string | undefined;
      const classId = req.query.classId as string | undefined;
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Build query with company filter via classes join
      let query = supabase
        .from('class_occurrences')
        .select('*, classes!inner(company_id, name)')
        .eq('classes.company_id', req.user!.company_id)
        .order('occurrence_date', { ascending: true })
        .order('start_time', { ascending: true });

      if (startDate) {
        query = query.gte('occurrence_date', startDate);
      }

      if (endDate) {
        query = query.lte('occurrence_date', endDate);
      }

      if (classId) {
        query = query.eq('class_id', classId);
      }

      const { data: occurrences, error } = await query;

      if (error) {
        console.error('Get class occurrences error:', error);
        res.status(500).json({ error: 'Failed to get class occurrences' });
        return;
      }

      res.json(occurrences || []);
    } catch (error) {
      console.error('Get class occurrences error:', error);
      res.status(500).json({ error: 'Failed to get class occurrences' });
    }
  }
);

// Get next class occurrence for company
router.get(
  '/next',
  authenticate,
  requireRole('admin', 'professor'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayStr = today.toISOString().split('T')[0];

      // Get next class occurrence (today or future)
      const { data: nextOccurrence, error } = await supabase
        .from('class_occurrences')
        .select('*, classes!inner(company_id, name, description)')
        .eq('classes.company_id', req.user!.company_id)
        .gte('occurrence_date', todayStr)
        .order('occurrence_date', { ascending: true })
        .order('start_time', { ascending: true })
        .limit(1)
        .single();

      if (error) {
        // No future occurrences found
        if (error.code === 'PGRST116') {
          res.json(null);
          return;
        }
        console.error('Get next class occurrence error:', error);
        res.status(500).json({ error: 'Failed to get next class occurrence' });
        return;
      }

      // Get check-ins count for this occurrence
      const { count: checkInsCount } = await supabase
        .from('check_ins')
        .select('*', { count: 'exact', head: true })
        .eq('class_occurrence_id', (nextOccurrence as any).id);

      res.json({
        ...(nextOccurrence as any),
        check_ins_count: checkInsCount || 0,
      });
    } catch (error) {
      console.error('Get next class occurrence error:', error);
      res.status(500).json({ error: 'Failed to get next class occurrence' });
    }
  }
);

// Get single class occurrence with check-ins
router.get(
  '/:id',
  authenticate,
  requireRole('admin', 'professor'),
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

      // Get class occurrence with class details
      const { data: occurrence, error: occurrenceError } = await supabase
        .from('class_occurrences')
        .select('*, classes!inner(company_id, name, description)')
        .eq('id', id)
        .eq('classes.company_id', req.user!.company_id)
        .single();

      if (occurrenceError || !occurrence) {
        res.status(404).json({ error: 'Class occurrence not found' });
        return;
      }

      // Get all check-ins for this occurrence with student details
      const { data: checkIns, error: checkInsError } = await supabase
        .from('check_ins')
        .select('*, profiles(id, full_name, email, avatar_url)')
        .eq('class_occurrence_id', id)
        .order('checked_in_at', { ascending: false });

      if (checkInsError) {
        console.error('Get check-ins error:', checkInsError);
        res.status(500).json({ error: 'Failed to get check-ins' });
        return;
      }

      res.json({
        ...(occurrence as any),
        check_ins: checkIns || [],
        check_ins_count: checkIns?.length || 0,
      });
    } catch (error) {
      console.error('Get class occurrence error:', error);
      res.status(500).json({ error: 'Failed to get class occurrence' });
    }
  }
);

// Get single class occurrence with check-ins
router.get(
  '/:id',
  authenticate,
  requireRole('admin', 'professor'),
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

      // Get class occurrence with class details
      const { data: occurrence, error: occurrenceError } = await supabase
        .from('class_occurrences')
        .select('*, classes!inner(company_id, name, description)')
        .eq('id', id)
        .eq('classes.company_id', req.user!.company_id)
        .single();

      if (occurrenceError || !occurrence) {
        res.status(404).json({ error: 'Class occurrence not found' });
        return;
      }

      // Get all check-ins for this occurrence with student details
      const { data: checkIns, error: checkInsError } = await supabase
        .from('check_ins')
        .select('*, profiles(id, full_name, email, avatar_url)')
        .eq('class_occurrence_id', id)
        .order('checked_in_at', { ascending: false });

      if (checkInsError) {
        console.error('Get check-ins error:', checkInsError);
        res.status(500).json({ error: 'Failed to get check-ins' });
        return;
      }

      res.json({
        ...(occurrence as any),
        check_ins: checkIns || [],
        check_ins_count: checkIns?.length || 0,
      });
    } catch (error) {
      console.error('Get class occurrence error:', error);
      res.status(500).json({ error: 'Failed to get class occurrence' });
    }
  }
);

// Create class occurrence (admin only)
router.post(
  '/',
  authenticate,
  requireRole('admin', 'professor'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const payload = CreateClassOccurrenceSchema.parse(req.body);

      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Verify class exists and belongs to company
      const { data: classData, error: classError } = await supabase
        .from('classes')
        .select('id, company_id')
        .eq('id', payload.class_id)
        .eq('company_id', req.user!.company_id)
        .single();

      if (classError || !classData) {
        res.status(404).json({ error: 'Class not found' });
        return;
      }

      // Validate time format and logic
      const startTime = payload.start_time;
      const endTime = payload.end_time;

      // Ensure end_time is after start_time
      const [startHours, startMinutes] = startTime.split(':').map(Number);
      const [endHours, endMinutes] = endTime.split(':').map(Number);
      const startTotalMinutes = startHours * 60 + startMinutes;
      const endTotalMinutes = endHours * 60 + endMinutes;

      if (endTotalMinutes <= startTotalMinutes) {
        res.status(400).json({
          error: 'end_time must be after start_time',
        });
        return;
      }

      // Check if occurrence already exists for this class on this date
      const { data: existingOccurrence } = await supabase
        .from('class_occurrences')
        .select('id')
        .eq('class_id', payload.class_id)
        .eq('occurrence_date', payload.occurrence_date)
        .single();

      if (existingOccurrence) {
        res.status(400).json({
          error: 'Class occurrence already exists for this date',
        });
        return;
      }

      const { data: occurrence, error } = await supabase
        .from('class_occurrences')
        .insert({
          class_id: payload.class_id,
          occurrence_date: payload.occurrence_date,
          start_time: startTime,
          end_time: endTime,
        })
        .select()
        .single();

      if (error) {
        console.error('Create class occurrence error:', error);
        res.status(500).json({ error: 'Failed to create class occurrence' });
        return;
      }

      res.status(201).json(occurrence);
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ error: 'Invalid request', details: error });
        return;
      }
      console.error('Create class occurrence error:', error);
      res.status(500).json({ error: 'Failed to create class occurrence' });
    }
  }
);

// Delete class occurrence (admin only)
router.delete(
  '/:id',
  authenticate,
  requireRole('admin', 'professor'),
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

      // Verify occurrence exists and class belongs to company
      const { data: occurrence, error: occurrenceError } = await supabase
        .from('class_occurrences')
        .select('id, class_id, occurrence_date, classes!inner(company_id)')
        .eq('id', id)
        .single();

      if (occurrenceError || !occurrence) {
        res.status(404).json({ error: 'Class occurrence not found' });
        return;
      }

      const occurrenceWithClass = occurrence as any;
      if (occurrenceWithClass.classes?.company_id !== req.user!.company_id) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }

      // Check if occurrence has check-ins
      const { data: checkIns, error: checkInsError } = await supabase
        .from('check_ins')
        .select('id')
        .eq('class_occurrence_id', id)
        .limit(1);

      if (checkInsError) {
        console.error('Check check-ins error:', checkInsError);
        res
          .status(500)
          .json({ error: 'Failed to check occurrence dependencies' });
        return;
      }

      if (checkIns && checkIns.length > 0) {
        res.status(400).json({
          error:
            'Cannot delete class occurrence with check-ins. Historical records must be preserved.',
        });
        return;
      }

      // Only allow deletion of future occurrences
      const occurrenceDate = new Date(occurrenceWithClass.occurrence_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (occurrenceDate < today) {
        res.status(400).json({
          error: 'Cannot delete past class occurrences',
        });
        return;
      }

      const { error } = await supabase
        .from('class_occurrences')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Delete class occurrence error:', error);
        res.status(500).json({ error: 'Failed to delete class occurrence' });
        return;
      }

      res.json({
        success: true,
        message: 'Class occurrence deleted successfully',
      });
    } catch (error) {
      console.error('Delete class occurrence error:', error);
      res.status(500).json({ error: 'Failed to delete class occurrence' });
    }
  }
);

export { router as classOccurrencesRouter };
