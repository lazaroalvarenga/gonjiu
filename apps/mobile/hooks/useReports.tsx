import { useState, useEffect } from 'react';
import { apiRequest } from '../src/utils/apiClient';

export interface DashboardMetrics {
  totalStudents: number;
  totalSubscriptions?: number;
  activeSubscriptions: number;
  pastDueSubscriptions?: number;
  totalInvoices?: number;
  openInvoices?: number;
  overdueInvoices?: number;
  paidInvoices?: number;
  monthlyRevenue?: number;
  previousMonthRevenue?: number;
  paidRevenue?: number;
  pendingRevenue?: number;
  overdueRevenue?: number;
  previousMonthPaidRevenue?: number;
  previousMonthPendingRevenue?: number;
  previousMonthOverdueRevenue?: number;
  defaultRate?: number;
  retentionRate?: number;
  averageAttendance: number;
  totalCheckIns?: number;
}

export interface FinancialReport {
  totalRevenue: number;
  paidRevenue: number;
  pendingRevenue: number;
  overdueRevenue: number;
  invoices: Array<{
    id: string;
    status: string;
    amount: number;
    due_date: string;
    paid_at?: string;
    created_at: string;
    subscriptions?: {
      prices?: {
        products?: {
          name: string;
        };
      };
    };
  }>;
}

export interface AttendanceReport {
  students: Array<{
    name: string;
    email: string;
    count: number;
    attendanceRate: number;
  }>;
  totalCheckIns: number;
  averageCheckInsPerStudent: number;
}

export function useDashboardMetrics() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiRequest<DashboardMetrics>(
        '/reports/dashboard',
        {
          method: 'GET',
        }
      );

      if (!response.ok || !response.data) {
        throw new Error('Failed to fetch dashboard metrics');
      }

      setMetrics(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setMetrics(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  return { metrics, loading, error, refetch: fetchMetrics };
}

export function useFinancialReport(startDate?: string, endDate?: string) {
  const [report, setReport] = useState<FinancialReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const url = `/reports/financial${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiRequest<FinancialReport>(url, {
        method: 'GET',
      });

      if (!response.ok || !response.data) {
        throw new Error('Failed to fetch financial report');
      }

      setReport(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setReport(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [startDate, endDate]);

  return { report, loading, error, refetch: fetchReport };
}

export function useAttendanceReport(startDate?: string, endDate?: string) {
  const [report, setReport] = useState<AttendanceReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const url = `/reports/attendance${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiRequest<AttendanceReport>(url, {
        method: 'GET',
      });

      if (!response.ok || !response.data) {
        throw new Error('Failed to fetch attendance report');
      }

      setReport(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setReport(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [startDate, endDate]);

  return { report, loading, error, refetch: fetchReport };
}

export interface OverdueStudent {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  overdueCount: number;
  totalAmount: number;
}

export interface AbsentStudent {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  daysSinceLastCheckIn: number | null;
}

export function useOverdueStudents() {
  const [students, setStudents] = useState<OverdueStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiRequest<OverdueStudent[]>(
        '/reports/overdue-students',
        {
          method: 'GET',
        }
      );

      if (!response.ok || !response.data) {
        throw new Error('Failed to fetch overdue students');
      }

      setStudents(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  return { students, loading, error, refetch: fetchStudents };
}

export function useAbsentStudents() {
  const [students, setStudents] = useState<AbsentStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiRequest<AbsentStudent[]>(
        '/reports/absent-students',
        {
          method: 'GET',
        }
      );

      if (!response.ok || !response.data) {
        throw new Error('Failed to fetch absent students');
      }

      setStudents(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  return { students, loading, error, refetch: fetchStudents };
}
