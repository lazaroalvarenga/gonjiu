import { Router, Response } from 'express';
import { createServerClient } from '@gonjiu/supabase';
import { CreateClassSchema, CreateClassOccurrenceSchema } from '@gonjiu/types';
import {
  authenticate,
  requireRole,
  AuthenticatedRequest,
} from '../middleware/auth';

const router: Router = Router();

// Get all classes for the company
router.get(
  '/',
  authenticate,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const active = req.query.active as string | undefined;
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // For professors, filter by instructor_id
      let query = supabase
        .from('classes')
        .select('*')
        .eq('company_id', req.user!.company_id);

      // If user is professor, only show classes assigned to them
      if (req.user!.role === 'professor') {
        query = query.eq('instructor_id', req.user!.id);
      }

      query = query
        .order('day_of_week', { ascending: true })
        .order('start_time', { ascending: true });

      // Filter by active status if provided
      if (active !== undefined) {
        const isActive = active === 'true';
        query = query.eq('active', isActive);
      }

      const { data: classes, error } = await query;

      if (error) {
        console.error('Get classes error:', error);
        res.status(500).json({ error: 'Failed to get classes' });
        return;
      }

      res.json(classes || []);
    } catch (error) {
      console.error('Get classes error:', error);
      res.status(500).json({ error: 'Failed to get classes' });
    }
  }
);

// Get single class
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

      let query = supabase
        .from('classes')
        .select('*')
        .eq('id', id)
        .eq('company_id', req.user!.company_id);

      // If user is professor, only show classes assigned to them
      if (req.user!.role === 'professor') {
        query = query.eq('instructor_id', req.user!.id);
      }

      const { data: classData, error } = await query.single();

      if (error || !classData) {
        res.status(404).json({ error: 'Class not found' });
        return;
      }

      res.json(classData);
    } catch (error) {
      console.error('Get class error:', error);
      res.status(500).json({ error: 'Failed to get class' });
    }
  }
);

// Create class (admin only)
router.post(
  '/',
  authenticate,
  requireRole('admin', 'professor'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      // Parse payload with new fields
      const bodyWithDefaults = {
        ...req.body,
        company_id: req.user!.company_id, // Force company_id from authenticated user
      };
      const payload = CreateClassSchema.parse(
        bodyWithDefaults
      ) as CreateClass & {
        instructor_id?: string;
        capacity?: number | null;
      };

      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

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

      const { data: classData, error } = await supabase
        .from('classes')
        .insert({
          company_id: payload.company_id,
          name: payload.name,
          description: payload.description || null,
          day_of_week: payload.day_of_week,
          start_time: startTime,
          end_time: endTime,
          active: payload.active !== undefined ? payload.active : true,
          instructor_id: payload.instructor_id || null,
          capacity: payload.capacity !== undefined ? payload.capacity : null,
        })
        .select()
        .single();

      if (error) {
        console.error('Create class error:', error);
        res.status(500).json({ error: 'Failed to create class' });
        return;
      }

      res.status(201).json(classData);
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ error: 'Invalid request', details: error });
        return;
      }
      console.error('Create class error:', error);
      res.status(500).json({ error: 'Failed to create class' });
    }
  }
);

// Update class (admin only)
router.patch(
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

      // Verify class exists and belongs to company
      const { data: existingClass, error: checkError } = await supabase
        .from('classes')
        .select('id, start_time, end_time, instructor_id, capacity')
        .eq('id', id)
        .eq('company_id', req.user!.company_id)
        .single();

      if (checkError || !existingClass) {
        res.status(404).json({ error: 'Class not found' });
        return;
      }

      const existingClassData = existingClass as {
        id: string;
        start_time: string;
        end_time: string;
        instructor_id?: string | null;
        capacity?: number | null;
      };

      // Build update object (only allowed fields)
      const updateData: {
        name?: string;
        description?: string | null;
        day_of_week?: number;
        start_time?: string;
        end_time?: string;
        active?: boolean;
        instructor_id?: string | null;
        capacity?: number | null;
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

      if (req.body.day_of_week !== undefined) {
        if (
          !Number.isInteger(req.body.day_of_week) ||
          req.body.day_of_week < 0 ||
          req.body.day_of_week > 6
        ) {
          res.status(400).json({
            error:
              'day_of_week must be an integer between 0 (Sunday) and 6 (Saturday)',
          });
          return;
        }
        updateData.day_of_week = req.body.day_of_week;
      }

      // Validate times together if either is being updated
      const startTime = req.body.start_time || existingClassData.start_time;
      const endTime = req.body.end_time || existingClassData.end_time;

      if (req.body.start_time !== undefined) {
        if (!/^\d{2}:\d{2}:\d{2}$/.test(req.body.start_time)) {
          res.status(400).json({
            error: 'start_time must be in format HH:MM:SS',
          });
          return;
        }
        updateData.start_time = req.body.start_time;
      }

      if (req.body.end_time !== undefined) {
        if (!/^\d{2}:\d{2}:\d{2}$/.test(req.body.end_time)) {
          res.status(400).json({
            error: 'end_time must be in format HH:MM:SS',
          });
          return;
        }
        updateData.end_time = req.body.end_time;
      }

      // Validate time logic if either time was updated
      if (
        req.body.start_time !== undefined ||
        req.body.end_time !== undefined
      ) {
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
      }

      if (req.body.active !== undefined) {
        if (typeof req.body.active !== 'boolean') {
          res.status(400).json({ error: 'Active must be a boolean' });
          return;
        }
        updateData.active = req.body.active;
      }

      if (req.body.instructor_id !== undefined) {
        if (req.body.instructor_id === null || req.body.instructor_id === '') {
          updateData.instructor_id = null;
        } else if (typeof req.body.instructor_id !== 'string') {
          res
            .status(400)
            .json({ error: 'instructor_id must be a UUID string or null' });
          return;
        } else {
          // Validate UUID format
          const uuidRegex =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
          if (!uuidRegex.test(req.body.instructor_id)) {
            res
              .status(400)
              .json({ error: 'instructor_id must be a valid UUID' });
            return;
          }
          // Verify instructor exists and is a professor in the same company
          const { data: instructor } = await supabase
            .from('profiles')
            .select('id, role, company_id')
            .eq('id', req.body.instructor_id)
            .single();

          if (!instructor) {
            res.status(404).json({ error: 'Instructor not found' });
            return;
          }

          if (instructor.role !== 'professor') {
            res
              .status(400)
              .json({ error: 'Instructor must have professor role' });
            return;
          }

          if (instructor.company_id !== req.user!.company_id) {
            res
              .status(403)
              .json({ error: 'Instructor must be from the same company' });
            return;
          }

          updateData.instructor_id = req.body.instructor_id;
        }
      }

      if (req.body.capacity !== undefined) {
        if (req.body.capacity === null || req.body.capacity === '') {
          updateData.capacity = null;
        } else if (
          !Number.isInteger(req.body.capacity) ||
          req.body.capacity <= 0
        ) {
          res
            .status(400)
            .json({ error: 'capacity must be a positive integer or null' });
          return;
        } else {
          updateData.capacity = req.body.capacity;
        }
      }

      if (Object.keys(updateData).length === 0) {
        res.status(400).json({ error: 'No valid fields to update' });
        return;
      }

      const { data: classData, error } = await supabase
        .from('classes')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Update class error:', error);
        res.status(500).json({ error: 'Failed to update class' });
        return;
      }

      res.json(classData);
    } catch (error) {
      console.error('Update class error:', error);
      res.status(500).json({ error: 'Failed to update class' });
    }
  }
);

// Delete class (admin only)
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

      // Verify class exists and belongs to company
      const { data: existingClass, error: checkError } = await supabase
        .from('classes')
        .select('id')
        .eq('id', id)
        .eq('company_id', req.user!.company_id)
        .single();

      if (checkError || !existingClass) {
        res.status(404).json({ error: 'Class not found' });
        return;
      }

      // Check if class has future occurrences (cannot delete if has future occurrences)
      const { data: futureOccurrences, error: futureOccurrencesError } =
        await supabase
          .from('class_occurrences')
          .select('id')
          .eq('class_id', id)
          .gte('occurrence_date', new Date().toISOString().split('T')[0]) // Future occurrences
          .limit(1);

      if (futureOccurrencesError) {
        console.error('Check occurrences error:', futureOccurrencesError);
        res.status(500).json({ error: 'Failed to check class dependencies' });
        return;
      }

      if (futureOccurrences && futureOccurrences.length > 0) {
        res.status(400).json({
          error:
            'Cannot delete class with future occurrences. Delete occurrences first or deactivate the class.',
        });
        return;
      }

      // Get all occurrence IDs for this class (for check-in check)
      const { data: allOccurrences } = await supabase
        .from('class_occurrences')
        .select('id')
        .eq('class_id', id);

      // Check if any occurrences have check-ins
      if (allOccurrences && allOccurrences.length > 0) {
        const occurrenceIds = allOccurrences.map((oc) => oc.id);
        const { data: checkIns, error: checkInsError } = await supabase
          .from('check_ins')
          .select('id')
          .in('class_occurrence_id', occurrenceIds)
          .limit(1);

        if (checkInsError) {
          console.error('Check check-ins error:', checkInsError);
          // Continue with deletion even if check fails
        } else if (checkIns && checkIns.length > 0) {
          // Warn but allow deletion - historical check-ins are preserved via occurrences
          // A better UX would be to deactivate the class instead of deleting
        }
      }

      // Delete class (cascade will handle class_occurrences)
      const { error } = await supabase.from('classes').delete().eq('id', id);

      if (error) {
        console.error('Delete class error:', error);
        res.status(500).json({ error: 'Failed to delete class' });
        return;
      }

      res.json({
        success: true,
        message:
          'Class deleted successfully. Note: Historical check-ins from past occurrences are preserved.',
      });
    } catch (error) {
      console.error('Delete class error:', error);
      res.status(500).json({ error: 'Failed to delete class' });
    }
  }
);

// Get occurrences for a class
router.get(
  '/:id/occurrences',
  authenticate,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const startDate = req.query.startDate as string | undefined;
      const endDate = req.query.endDate as string | undefined;
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);

      // Verify class belongs to company
      const { data: classData, error: classError } = await supabase
        .from('classes')
        .select('id, company_id')
        .eq('id', id)
        .eq('company_id', req.user!.company_id)
        .single();

      if (classError || !classData) {
        res.status(404).json({ error: 'Class not found' });
        return;
      }

      let query = supabase
        .from('class_occurrences')
        .select('*')
        .eq('class_id', id)
        .order('occurrence_date', { ascending: true });

      if (startDate) {
        query = query.gte('occurrence_date', startDate);
      }

      if (endDate) {
        query = query.lte('occurrence_date', endDate);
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

export { router as classesRouter };
