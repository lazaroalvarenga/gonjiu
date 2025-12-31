import { Router, Response } from 'express';
import { createServerClient } from '@gonjiu/supabase';
import {
  authenticate,
  requireRole,
  AuthenticatedRequest,
} from '../middleware/auth';

const router: Router = Router();

// Get dashboard metrics (admin and professor - professor gets non-financial metrics)
router.get(
  '/dashboard',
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
      const adminId = req.user!.id;

      // Get admin's company
      const { data: adminProfile } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', adminId)
        .single();

      if (!adminProfile?.company_id) {
        res.status(404).json({ error: 'Company not found' });
        return;
      }

      const companyId = adminProfile.company_id;

      // Get all students in the company
      const { data: students } = await supabase
        .from('profiles')
        .select('id')
        .eq('company_id', companyId)
        .eq('role', 'student');

      const studentIds = students?.map((s) => s.id) || [];

      if (studentIds.length === 0) {
        res.json({
          totalStudents: 0,
          totalSubscriptions: 0,
          activeSubscriptions: 0,
          totalInvoices: 0,
          openInvoices: 0,
          overdueInvoices: 0,
          paidInvoices: 0,
          monthlyRevenue: 0,
          defaultRate: 0,
          retentionRate: 0,
          averageAttendance: 0,
          totalCheckIns: 0,
        });
        return;
      }

      // Get subscriptions
      const { data: subscriptions } = await supabase
        .from('subscriptions')
        .select('id, status, current_period_start, current_period_end')
        .in('profile_id', studentIds);

      const activeSubscriptions =
        subscriptions?.filter((s) => s.status === 'active') || [];
      const pastDueSubscriptions =
        subscriptions?.filter((s) => s.status === 'past_due') || [];

      // Get invoices
      const { data: invoices } = await supabase
        .from('invoices')
        .select('id, status, amount, paid_at, due_date')
        .in('subscription_id', subscriptions?.map((s) => s.id) || []);

      const today = new Date();
      const firstDayOfMonth = new Date(
        today.getFullYear(),
        today.getMonth(),
        1
      );
      const lastDayOfMonth = new Date(
        today.getFullYear(),
        today.getMonth() + 1,
        0
      );

      // Previous month dates
      const firstDayOfPreviousMonth = new Date(
        today.getFullYear(),
        today.getMonth() - 1,
        1
      );
      const lastDayOfPreviousMonth = new Date(
        today.getFullYear(),
        today.getMonth(),
        0
      );

      // Calculate metrics
      const totalStudents = studentIds.length;
      const totalSubscriptions = subscriptions?.length || 0;
      const totalInvoices = invoices?.length || 0;
      const openInvoices =
        invoices?.filter((i) => i.status === 'open').length || 0;
      const overdueInvoices =
        invoices?.filter((i) => i.status === 'overdue').length || 0;
      const paidInvoices =
        invoices?.filter((i) => i.status === 'paid').length || 0;

      // Monthly revenue (paid invoices this month)
      const monthlyRevenue =
        invoices
          ?.filter(
            (i) =>
              i.status === 'paid' &&
              i.paid_at &&
              new Date(i.paid_at) >= firstDayOfMonth &&
              new Date(i.paid_at) <= lastDayOfMonth
          )
          .reduce((sum, i) => sum + (i.amount || 0), 0) || 0;

      // Previous month revenue (paid invoices last month)
      const previousMonthRevenue =
        invoices
          ?.filter(
            (i) =>
              i.status === 'paid' &&
              i.paid_at &&
              new Date(i.paid_at) >= firstDayOfPreviousMonth &&
              new Date(i.paid_at) <= lastDayOfPreviousMonth
          )
          .reduce((sum, i) => sum + (i.amount || 0), 0) || 0;

      // Revenue by status (current month)
      // Paid revenue (only paid invoices with paid_at in current month)
      const paidRevenue =
        invoices
          ?.filter(
            (i) =>
              i.status === 'paid' &&
              i.paid_at &&
              new Date(i.paid_at) >= firstDayOfMonth &&
              new Date(i.paid_at) <= lastDayOfMonth
          )
          .reduce((sum, i) => sum + (i.amount || 0), 0) || 0;

      // Pending revenue (open invoices - all open invoices regardless of date)
      const pendingRevenue =
        invoices
          ?.filter((i) => i.status === 'open')
          .reduce((sum, i) => sum + (i.amount || 0), 0) || 0;

      // Overdue revenue (overdue invoices - all overdue invoices regardless of date)
      const overdueRevenue =
        invoices
          ?.filter((i) => i.status === 'overdue')
          .reduce((sum, i) => sum + (i.amount || 0), 0) || 0;

      // Revenue by status (previous month)
      const previousMonthPaidRevenue =
        invoices
          ?.filter(
            (i) =>
              i.status === 'paid' &&
              i.paid_at &&
              new Date(i.paid_at) >= firstDayOfPreviousMonth &&
              new Date(i.paid_at) <= lastDayOfPreviousMonth
          )
          .reduce((sum, i) => sum + (i.amount || 0), 0) || 0;

      // For pending and overdue previous month, we calculate based on invoices that:
      // 1. Were created before or during the previous month
      // 2. Were not paid before the end of the previous month
      // 3. Had due dates in the previous month or earlier

      // Previous month pending revenue (open invoices that existed at end of previous month)
      const previousMonthPendingRevenue =
        invoices
          ?.filter(
            (i) =>
              i.status === 'open' &&
              new Date(i.created_at) <= lastDayOfPreviousMonth &&
              (!i.paid_at || new Date(i.paid_at) > lastDayOfPreviousMonth) &&
              new Date(i.due_date) <= lastDayOfPreviousMonth
          )
          .reduce((sum, i) => sum + (i.amount || 0), 0) || 0;

      // Previous month overdue revenue (overdue invoices that existed at end of previous month)
      const previousMonthOverdueRevenue =
        invoices
          ?.filter(
            (i) =>
              i.status === 'overdue' &&
              new Date(i.created_at) <= lastDayOfPreviousMonth &&
              (!i.paid_at || new Date(i.paid_at) > lastDayOfPreviousMonth) &&
              new Date(i.due_date) < lastDayOfPreviousMonth
          )
          .reduce((sum, i) => sum + (i.amount || 0), 0) || 0;

      // Default rate (overdue + open invoices / total invoices)
      const defaultRate =
        totalInvoices > 0
          ? ((overdueInvoices + openInvoices) / totalInvoices) * 100
          : 0;

      // Retention rate (active subscriptions / total subscriptions)
      const retentionRate =
        totalSubscriptions > 0
          ? (activeSubscriptions.length / totalSubscriptions) * 100
          : 0;

      // Get total check-ins count (all time)
      const { data: allCheckIns } = await supabase
        .from('check_ins')
        .select('id')
        .in('profile_id', studentIds);

      const totalCheckIns = allCheckIns?.length || 0;

      // Get check-ins for average attendance (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data: checkIns } = await supabase
        .from('check_ins')
        .select('profile_id')
        .in('profile_id', studentIds)
        .gte('created_at', thirtyDaysAgo.toISOString());

      const uniqueStudentsWithCheckIns = new Set(
        checkIns?.map((c) => c.profile_id) || []
      ).size;

      const averageAttendance =
        totalStudents > 0
          ? (uniqueStudentsWithCheckIns / totalStudents) * 100
          : 0;

      // For professors, exclude financial data
      if (req.user!.role === 'professor') {
        res.json({
          totalStudents,
          activeSubscriptions: activeSubscriptions.length,
          averageAttendance: Math.round(averageAttendance * 100) / 100,
          totalCheckIns,
        });
        return;
      }

      // For admin, return all metrics
      res.json({
        totalStudents,
        totalSubscriptions,
        activeSubscriptions: activeSubscriptions.length,
        pastDueSubscriptions: pastDueSubscriptions.length,
        totalInvoices,
        openInvoices,
        overdueInvoices,
        paidInvoices,
        monthlyRevenue: monthlyRevenue / 100, // Convert from cents to reais
        previousMonthRevenue: previousMonthRevenue / 100,
        paidRevenue: paidRevenue / 100,
        pendingRevenue: pendingRevenue / 100,
        overdueRevenue: overdueRevenue / 100,
        previousMonthPaidRevenue: previousMonthPaidRevenue / 100,
        previousMonthPendingRevenue: previousMonthPendingRevenue / 100,
        previousMonthOverdueRevenue: previousMonthOverdueRevenue / 100,
        defaultRate: Math.round(defaultRate * 100) / 100,
        retentionRate: Math.round(retentionRate * 100) / 100,
        averageAttendance: Math.round(averageAttendance * 100) / 100,
        totalCheckIns,
      });
    } catch (error) {
      console.error('Get dashboard metrics error:', error);
      res.status(500).json({ error: 'Failed to get dashboard metrics' });
    }
  }
);

// Get financial reports
router.get(
  '/financial',
  authenticate,
  requireRole('admin'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);
      const adminId = req.user!.id;

      // Get admin's company
      const { data: adminProfile } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', adminId)
        .single();

      if (!adminProfile?.company_id) {
        res.status(404).json({ error: 'Company not found' });
        return;
      }

      const companyId = adminProfile.company_id;

      // Get all students in the company
      const { data: students } = await supabase
        .from('profiles')
        .select('id')
        .eq('company_id', companyId)
        .eq('role', 'student');

      const studentIds = students?.map((s) => s.id) || [];

      if (studentIds.length === 0) {
        res.json({
          totalRevenue: 0,
          paidRevenue: 0,
          pendingRevenue: 0,
          overdueRevenue: 0,
          invoices: [],
        });
        return;
      }

      // Get subscriptions
      const { data: subscriptions } = await supabase
        .from('subscriptions')
        .select('id')
        .in('profile_id', studentIds);

      const subscriptionIds = subscriptions?.map((s) => s.id) || [];

      if (subscriptionIds.length === 0) {
        res.json({
          totalRevenue: 0,
          paidRevenue: 0,
          pendingRevenue: 0,
          overdueRevenue: 0,
          invoices: [],
        });
        return;
      }

      // Build query
      let query = supabase
        .from('invoices')
        .select(
          'id, status, amount, due_date, paid_at, created_at, subscriptions(*, prices(*, products(*)))'
        )
        .in('subscription_id', subscriptionIds);

      if (startDate) {
        query = query.gte('created_at', startDate);
      }
      if (endDate) {
        query = query.lte('created_at', endDate);
      }

      const { data: invoices } = await query.order('created_at', {
        ascending: false,
      });

      // Calculate totals
      const totalRevenue =
        invoices?.reduce((sum, i) => sum + (i.amount || 0), 0) || 0;
      const paidRevenue =
        invoices
          ?.filter((i) => i.status === 'paid')
          .reduce((sum, i) => sum + (i.amount || 0), 0) || 0;
      const pendingRevenue =
        invoices
          ?.filter((i) => i.status === 'open')
          .reduce((sum, i) => sum + (i.amount || 0), 0) || 0;
      const overdueRevenue =
        invoices
          ?.filter((i) => i.status === 'overdue')
          .reduce((sum, i) => sum + (i.amount || 0), 0) || 0;

      res.json({
        totalRevenue: totalRevenue / 100, // Convert from cents to reais
        paidRevenue: paidRevenue / 100,
        pendingRevenue: pendingRevenue / 100,
        overdueRevenue: overdueRevenue / 100,
        invoices:
          invoices?.map((i) => ({
            ...i,
            amount: (i.amount || 0) / 100,
          })) || [],
      });
    } catch (error) {
      console.error('Get financial reports error:', error);
      res.status(500).json({ error: 'Failed to get financial reports' });
    }
  }
);

// Get attendance reports (admin and professor)
router.get(
  '/attendance',
  authenticate,
  requireRole('admin', 'professor'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;

      if (!supabaseUrl || !supabaseKey) {
        res.status(500).json({ error: 'Server configuration error' });
        return;
      }

      const supabase = createServerClient(supabaseUrl, supabaseKey);
      const adminId = req.user!.id;

      // Get admin's company
      const { data: adminProfile } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', adminId)
        .single();

      if (!adminProfile?.company_id) {
        res.status(404).json({ error: 'Company not found' });
        return;
      }

      const companyId = adminProfile.company_id;

      // Get all students in the company
      const { data: students } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .eq('company_id', companyId)
        .eq('role', 'student');

      const studentIds = students?.map((s) => s.id) || [];

      if (studentIds.length === 0) {
        res.json({
          students: [],
          totalCheckIns: 0,
          averageCheckInsPerStudent: 0,
        });
        return;
      }

      // Build query for check-ins
      let checkInsQuery = supabase
        .from('check_ins')
        .select('profile_id, created_at')
        .in('profile_id', studentIds);

      if (startDate) {
        checkInsQuery = checkInsQuery.gte('created_at', startDate);
      }
      if (endDate) {
        checkInsQuery = checkInsQuery.lte('created_at', endDate);
      }

      const { data: checkIns } = await checkInsQuery;

      // Calculate attendance per student
      const attendanceByStudent = new Map<
        string,
        { name: string; email: string; count: number }
      >();

      students?.forEach((student) => {
        attendanceByStudent.set(student.id, {
          name: student.full_name,
          email: student.email || '',
          count: 0,
        });
      });

      checkIns?.forEach((checkIn) => {
        const student = attendanceByStudent.get(checkIn.profile_id);
        if (student) {
          student.count++;
        }
      });

      const studentsWithAttendance = Array.from(
        attendanceByStudent.values()
      ).map((s) => ({
        ...s,
        attendanceRate:
          studentIds.length > 0 ? (s.count / studentIds.length) * 100 : 0,
      }));

      const totalCheckIns = checkIns?.length || 0;
      const averageCheckInsPerStudent =
        studentIds.length > 0 ? totalCheckIns / studentIds.length : 0;

      res.json({
        students: studentsWithAttendance.sort((a, b) => b.count - a.count),
        totalCheckIns,
        averageCheckInsPerStudent:
          Math.round(averageCheckInsPerStudent * 100) / 100,
      });
    } catch (error) {
      console.error('Get attendance reports error:', error);
      res.status(500).json({ error: 'Failed to get attendance reports' });
    }
  }
);

// Get students with overdue invoices (inadimplentes)
router.get(
  '/overdue-students',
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
      const adminId = req.user!.id;

      // Get admin's company
      const { data: adminProfile } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', adminId)
        .single();

      if (!adminProfile?.company_id) {
        res.status(404).json({ error: 'Company not found' });
        return;
      }

      const companyId = adminProfile.company_id;

      // Get all students in the company
      const { data: students } = await supabase
        .from('profiles')
        .select('id, full_name, email, avatar_url')
        .eq('company_id', companyId)
        .eq('role', 'student');

      const studentIds = students?.map((s) => s.id) || [];

      if (studentIds.length === 0) {
        res.json([]);
        return;
      }

      // Get subscriptions for these students
      const { data: subscriptions } = await supabase
        .from('subscriptions')
        .select('id, profile_id')
        .in('profile_id', studentIds);

      const subscriptionIds = subscriptions?.map((s) => s.id) || [];

      if (subscriptionIds.length === 0) {
        res.json([]);
        return;
      }

      // Get overdue invoices
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const { data: overdueInvoices } = await supabase
        .from('invoices')
        .select('id, subscription_id, amount, due_date')
        .in('subscription_id', subscriptionIds)
        .eq('status', 'overdue')
        .lte('due_date', today.toISOString());

      // Group by student (profile_id)
      const studentsWithOverdue = new Map<
        string,
        {
          id: string;
          full_name: string;
          email: string;
          avatar_url: string | null;
          overdueCount: number;
          totalAmount: number;
        }
      >();

      subscriptions?.forEach((sub) => {
        const student = students?.find((s) => s.id === sub.profile_id);
        if (student) {
          studentsWithOverdue.set(sub.profile_id, {
            id: student.id,
            full_name: student.full_name,
            email: student.email || '',
            avatar_url: student.avatar_url,
            overdueCount: 0,
            totalAmount: 0,
          });
        }
      });

      overdueInvoices?.forEach((invoice) => {
        const subscription = subscriptions?.find(
          (s) => s.id === invoice.subscription_id
        );
        if (subscription) {
          const student = studentsWithOverdue.get(subscription.profile_id);
          if (student) {
            student.overdueCount++;
            student.totalAmount += invoice.amount || 0;
          }
        }
      });

      // Convert to array and convert amounts from cents to reais
      const result = Array.from(studentsWithOverdue.values())
        .filter((s) => s.overdueCount > 0)
        .map((s) => ({
          ...s,
          totalAmount: s.totalAmount / 100, // Convert from cents to reais
        }))
        .sort((a, b) => b.totalAmount - a.totalAmount);

      res.json(result);
    } catch (error) {
      console.error('Get overdue students error:', error);
      res.status(500).json({ error: 'Failed to get overdue students' });
    }
  }
);

// Get students absent for more than 14 days (ausentes)
router.get(
  '/absent-students',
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
      const adminId = req.user!.id;

      // Get admin's company
      const { data: adminProfile } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', adminId)
        .single();

      if (!adminProfile?.company_id) {
        res.status(404).json({ error: 'Company not found' });
        return;
      }

      const companyId = adminProfile.company_id;

      // Get all students in the company with active subscriptions
      const { data: students } = await supabase
        .from('profiles')
        .select('id, full_name, email, avatar_url')
        .eq('company_id', companyId)
        .eq('role', 'student');

      const studentIds = students?.map((s) => s.id) || [];

      if (studentIds.length === 0) {
        res.json([]);
        return;
      }

      // Get active subscriptions
      const { data: activeSubscriptions } = await supabase
        .from('subscriptions')
        .select('profile_id')
        .in('profile_id', studentIds)
        .eq('status', 'active');

      const activeStudentIds = new Set(
        activeSubscriptions?.map((s) => s.profile_id) || []
      );

      // Calculate 14 days ago
      const fourteenDaysAgo = new Date();
      fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
      fourteenDaysAgo.setHours(0, 0, 0, 0);

      // Get last check-in for each student
      const { data: lastCheckIns } = await supabase
        .from('check_ins')
        .select('profile_id, created_at')
        .in('profile_id', studentIds)
        .order('created_at', { ascending: false });

      // Group by student and get most recent check-in
      const lastCheckInByStudent = new Map<string, Date>();
      lastCheckIns?.forEach((checkIn) => {
        const existing = lastCheckInByStudent.get(checkIn.profile_id);
        const checkInDate = new Date(checkIn.created_at);
        if (!existing || checkInDate > existing) {
          lastCheckInByStudent.set(checkIn.profile_id, checkInDate);
        }
      });

      // Find students absent for more than 14 days
      const absentStudents =
        students
          ?.filter((student) => {
            // Only include students with active subscriptions
            if (!activeStudentIds.has(student.id)) {
              return false;
            }

            const lastCheckIn = lastCheckInByStudent.get(student.id);
            if (!lastCheckIn) {
              // Never checked in - consider absent
              return true;
            }

            // Check if last check-in was more than 14 days ago
            return lastCheckIn < fourteenDaysAgo;
          })
          .map((student) => {
            const lastCheckIn = lastCheckInByStudent.get(student.id);
            const daysSinceLastCheckIn = lastCheckIn
              ? Math.floor(
                  (new Date().getTime() - lastCheckIn.getTime()) /
                    (1000 * 60 * 60 * 24)
                )
              : null;

            return {
              id: student.id,
              full_name: student.full_name,
              email: student.email || '',
              avatar_url: student.avatar_url,
              daysSinceLastCheckIn,
            };
          })
          .sort((a, b) => {
            const daysA = a.daysSinceLastCheckIn ?? Infinity;
            const daysB = b.daysSinceLastCheckIn ?? Infinity;
            return daysB - daysA; // Most absent first
          }) || [];

      res.json(absentStudents);
    } catch (error) {
      console.error('Get absent students error:', error);
      res.status(500).json({ error: 'Failed to get absent students' });
    }
  }
);

export { router as reportsRouter };
