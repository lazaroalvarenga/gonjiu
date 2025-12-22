import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { useStudentContext } from '../contexts/StudentContext';
import { apiRequest } from '../src/utils/apiClient';

export interface Subscription {
  id: string;
  status: 'active' | 'past_due' | 'canceled' | 'unpaid';
  current_period_end: string;
  prices?: {
    id: string;
    amount: number;
    products?: {
      id: string;
      name: string;
    };
  };
}

export interface ClassOccurrence {
  id: string;
  class_id: string;
  occurrence_date: string;
  start_time: string;
  end_time: string;
  classes?: {
    id: string;
    name: string;
  };
}

export interface CheckIn {
  id: string;
  class_occurrence_id: string;
  checked_in_at: string;
  class_occurrences?: ClassOccurrence;
}

export interface GuardianStudentHomeData {
  subscription: Subscription | null;
  nextClass: ClassOccurrence | null;
  weekClasses: ClassOccurrence[];
  recentCheckIns: CheckIn[];
  loading: boolean;
  error: string | null;
}

/**
 * Hook for guardian to view student home data
 * Similar to useStudentHome but filters by selected student
 */
export function useGuardianStudentHome() {
  const { user, isAuthenticated } = useAuth();
  const { selectedStudent } = useStudentContext();
  const [data, setData] = useState<GuardianStudentHomeData>({
    subscription: null,
    nextClass: null,
    weekClasses: [],
    recentCheckIns: [],
    loading: true,
    error: null,
  });

  const fetchData = useCallback(async () => {
    if (
      !isAuthenticated ||
      !user ||
      user.role !== 'guardian' ||
      !selectedStudent
    ) {
      setData((prev) => ({ ...prev, loading: false }));
      return;
    }

    setData((prev) => ({ ...prev, loading: true, error: null }));

    try {
      // Fetch subscription for the selected student
      // Note: API needs to support guardian accessing student subscriptions
      // For now, we'll use profileId query param (API may need update)
      const subscriptionRes = await apiRequest<Subscription[]>(
        `/subscriptions?profileId=${selectedStudent.id}`,
        { method: 'GET' }
      );

      let subscription: Subscription | null = null;
      if (subscriptionRes.ok && subscriptionRes.data) {
        const subscriptions: Subscription[] = subscriptionRes.data;
        subscription =
          subscriptions.find(
            (s) => s.status === 'active' || s.status === 'past_due'
          ) ||
          subscriptions[0] ||
          null;
      }

      // Fetch class occurrences for this week
      const today = new Date();
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - today.getDay()); // Sunday
      startOfWeek.setHours(0, 0, 0, 0);

      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6); // Saturday
      endOfWeek.setHours(23, 59, 59, 999);

      const classesRes = await apiRequest<ClassOccurrence[]>(
        `/class-occurrences?startDate=${startOfWeek.toISOString()}&endDate=${endOfWeek.toISOString()}`,
        { method: 'GET' }
      );

      let weekClasses: ClassOccurrence[] = [];
      if (classesRes.ok && classesRes.data) {
        weekClasses = classesRes.data;
      }

      // Find next class
      const now = new Date();
      const upcomingClasses = weekClasses
        .filter((cls) => {
          const classDate = new Date(
            `${cls.occurrence_date}T${cls.start_time}`
          );
          return classDate > now;
        })
        .sort((a, b) => {
          const dateA = new Date(`${a.occurrence_date}T${a.start_time}`);
          const dateB = new Date(`${b.occurrence_date}T${b.start_time}`);
          return dateA.getTime() - dateB.getTime();
        });

      const nextClass = upcomingClasses[0] || null;

      // Fetch recent check-ins
      // API accepts profileId query param
      const checkInsRes = await apiRequest<CheckIn[]>(
        `/check-ins?profileId=${selectedStudent.id}`,
        { method: 'GET' }
      );

      let recentCheckIns: CheckIn[] = [];
      if (checkInsRes.ok && checkInsRes.data) {
        recentCheckIns = checkInsRes.data.slice(0, 10); // Last 10
      }

      setData({
        subscription,
        nextClass,
        weekClasses,
        recentCheckIns,
        loading: false,
        error: null,
      });
    } catch (err: any) {
      console.error('Error fetching guardian student home data:', err);
      setData((prev) => ({
        ...prev,
        loading: false,
        error: err.message || 'Erro ao carregar dados do aluno',
      }));
    }
  }, [isAuthenticated, user, selectedStudent]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    ...data,
    refetch: fetchData,
  };
}
