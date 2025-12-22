import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { useStudentContext } from '../contexts/StudentContext';
import { useGuardianCheckIns } from './useGuardianCheckIns';
import { apiRequest } from '../src/utils/apiClient';

export interface GraduationLevel {
  id: string;
  name: string;
  belt_color: string;
  order_index: number;
}

export interface GraduationHistoryItem {
  id: string;
  awarded_at: string;
  notes?: string | null;
  graduation_levels: GraduationLevel;
}

export interface MonthlyStats {
  checkIns: number;
  frequency: number;
  streak: number;
}

/**
 * Hook for guardian to view student progress
 * Uses selected student context
 */
export function useGuardianProgress() {
  const { user, isAuthenticated } = useAuth();
  const { selectedStudent } = useStudentContext();
  const { checkIns } = useGuardianCheckIns();
  const [currentGraduation, setCurrentGraduation] =
    useState<GraduationLevel | null>(null);
  const [graduationHistory, setGraduationHistory] = useState<
    GraduationHistoryItem[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProgress = useCallback(async () => {
    if (
      !isAuthenticated ||
      !user ||
      user.role !== 'guardian' ||
      !selectedStudent
    ) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Fetch graduation history
      // Note: API endpoint may need to support profileId query param
      // For now, we'll use the student's profile directly
      const historyResponse = await apiRequest<GraduationHistoryItem[]>(
        `/graduations/${selectedStudent.id}/history`,
        { method: 'GET' }
      );

      if (historyResponse.ok && historyResponse.data) {
        const history = historyResponse.data;
        setGraduationHistory(history);

        // Current graduation is the most recent one
        if (history.length > 0) {
          setCurrentGraduation(history[0].graduation_levels);
        }
      }
    } catch (err: any) {
      console.error('Error fetching guardian progress:', err);
      setError(err.message || 'Erro ao carregar progresso');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, selectedStudent]);

  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  // Calculate monthly stats from check-ins
  const monthlyStats: MonthlyStats = (() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const monthlyCheckIns = checkIns.filter((checkIn) => {
      const checkInDate = new Date(checkIn.checked_in_at);
      return checkInDate >= startOfMonth && checkInDate <= endOfMonth;
    });

    // Calculate frequency (percentage of days with check-ins)
    const daysInMonth = endOfMonth.getDate();
    const uniqueDays = new Set(
      monthlyCheckIns.map((ci) => new Date(ci.checked_in_at).toDateString())
    ).size;
    const frequency = Math.round((uniqueDays / daysInMonth) * 100);

    // Calculate streak (consecutive days with check-ins)
    let streak = 0;
    const sortedCheckIns = [...monthlyCheckIns].sort(
      (a, b) =>
        new Date(b.checked_in_at).getTime() -
        new Date(a.checked_in_at).getTime()
    );

    if (sortedCheckIns.length > 0) {
      let currentStreak = 0;
      let lastDate: Date | null = null;

      for (const checkIn of sortedCheckIns) {
        const checkInDate = new Date(checkIn.checked_in_at);
        checkInDate.setHours(0, 0, 0, 0);

        if (!lastDate) {
          lastDate = checkInDate;
          currentStreak = 1;
        } else {
          const daysDiff =
            (lastDate.getTime() - checkInDate.getTime()) /
            (1000 * 60 * 60 * 24);
          if (daysDiff === 1) {
            currentStreak++;
            lastDate = checkInDate;
          } else {
            break;
          }
        }
      }

      streak = currentStreak;
    }

    return {
      checkIns: monthlyCheckIns.length,
      frequency,
      streak,
    };
  })();

  // Weekly attendance chart data
  const weeklyAttendanceChartData = (() => {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay()); // Sunday
    weekStart.setHours(0, 0, 0, 0);

    const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const data = weekDays.map((day, index) => {
      const dayDate = new Date(weekStart);
      dayDate.setDate(weekStart.getDate() + index);

      const dayCheckIns = checkIns.filter((checkIn) => {
        const checkInDate = new Date(checkIn.checked_in_at);
        return checkInDate.toDateString() === dayDate.toDateString();
      });

      return {
        day,
        count: dayCheckIns.length,
      };
    });

    return data;
  })();

  return {
    currentGraduation,
    graduationHistory,
    monthlyStats,
    weeklyAttendanceChartData,
    loading,
    error,
    refetch: fetchProgress,
  };
}
