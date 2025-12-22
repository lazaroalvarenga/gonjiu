import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './useAuth';
import { useCheckIns } from './useCheckIns';
import { getApiUrl } from '../src/config/api';

const API_URL = getApiUrl();

export interface GraduationHistoryItem {
  id: string;
  profile_id: string;
  graduation_level_id: string;
  awarded_at: string;
  notes?: string | null;
  graduation_levels: {
    id: string;
    name: string;
    belt_color: string;
    order_index: number;
  };
}

export interface ProgressData {
  currentGraduation: GraduationHistoryItem | null;
  graduationHistory: GraduationHistoryItem[];
  monthlyStats: {
    totalCheckIns: number;
    totalClasses: number;
    frequency: number;
    currentStreak: number;
    longestStreak: number;
  };
  weeklyCheckIns: Array<{ date: string; count: number }>;
  monthlyCheckIns: Array<{ week: string; count: number }>;
  loading: boolean;
  error: string | null;
}

export function useProgress() {
  const { user, isAuthenticated } = useAuth();
  const { checkIns } = useCheckIns();
  const [graduationHistory, setGraduationHistory] = useState<
    GraduationHistoryItem[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGraduationHistory = useCallback(async () => {
    if (!isAuthenticated || !user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const accessToken = await getAccessToken();
      if (!accessToken) {
        throw new Error('Não autenticado');
      }

      const response = await fetch(
        `${API_URL}/graduations/history/${user.id}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error || 'Erro ao buscar histórico de graduações'
        );
      }

      const data: GraduationHistoryItem[] = await response.json();
      setGraduationHistory(data);
    } catch (err: any) {
      console.error('Error fetching graduation history:', err);
      setError(err.message || 'Erro ao carregar histórico de graduações');
      setGraduationHistory([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    fetchGraduationHistory();
  }, [fetchGraduationHistory]);

  // Calculate current graduation (most recent)
  const currentGraduation = useMemo(() => {
    if (graduationHistory.length === 0) return null;
    return graduationHistory[0]; // Already sorted by awarded_at DESC
  }, [graduationHistory]);

  // Calculate monthly stats from check-ins
  const monthlyStats = useMemo(() => {
    if (!checkIns || checkIns.length === 0) {
      return {
        totalCheckIns: 0,
        totalClasses: 0,
        frequency: 0,
        currentStreak: 0,
        longestStreak: 0,
      };
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // Filter check-ins from this month
    const monthlyCheckIns = checkIns.filter((ci) => {
      const checkInDate = new Date(ci.checked_in_at);
      return checkInDate >= startOfMonth && checkInDate <= endOfMonth;
    });

    // Calculate streaks
    const sortedCheckIns = [...checkIns]
      .sort(
        (a, b) =>
          new Date(b.checked_in_at).getTime() -
          new Date(a.checked_in_at).getTime()
      )
      .map((ci) => new Date(ci.checked_in_at).toDateString());

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    const today = new Date().toDateString();
    let expectedDate = new Date(today);

    // Calculate current streak
    for (const checkInDate of sortedCheckIns) {
      const checkInDateObj = new Date(checkInDate);
      const daysDiff = Math.floor(
        (expectedDate.getTime() - checkInDateObj.getTime()) /
          (1000 * 60 * 60 * 24)
      );

      if (daysDiff === 0 || daysDiff === 1) {
        currentStreak++;
        expectedDate = new Date(checkInDateObj);
        expectedDate.setDate(expectedDate.getDate() - 1);
      } else {
        break;
      }
    }

    // Calculate longest streak
    expectedDate = new Date(sortedCheckIns[0] || today);
    for (const checkInDate of sortedCheckIns) {
      const checkInDateObj = new Date(checkInDate);
      const daysDiff = Math.floor(
        (expectedDate.getTime() - checkInDateObj.getTime()) /
          (1000 * 60 * 60 * 24)
      );

      if (daysDiff === 0 || daysDiff === 1) {
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
        expectedDate = new Date(checkInDateObj);
        expectedDate.setDate(expectedDate.getDate() - 1);
      } else {
        tempStreak = 1;
        expectedDate = new Date(checkInDateObj);
        expectedDate.setDate(expectedDate.getDate() - 1);
      }
    }

    // Estimate total classes (assuming 3 classes per week)
    const weeksInMonth = Math.ceil(
      (endOfMonth.getTime() - startOfMonth.getTime()) /
        (1000 * 60 * 60 * 24 * 7)
    );
    const estimatedTotalClasses = weeksInMonth * 3;

    return {
      totalCheckIns: monthlyCheckIns.length,
      totalClasses: estimatedTotalClasses,
      frequency:
        estimatedTotalClasses > 0
          ? Math.round((monthlyCheckIns.length / estimatedTotalClasses) * 100)
          : 0,
      currentStreak,
      longestStreak,
    };
  }, [checkIns]);

  // Calculate weekly check-ins (last 7 days)
  const weeklyCheckIns = useMemo(() => {
    if (!checkIns || checkIns.length === 0) {
      return Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        return { date: date.toISOString().split('T')[0], count: 0 };
      });
    }

    const now = new Date();
    const weekDays = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(now);
      date.setDate(date.getDate() - (6 - i));
      date.setHours(0, 0, 0, 0);
      return date.toISOString().split('T')[0];
    });

    return weekDays.map((date) => {
      const count = checkIns.filter((ci) => {
        const checkInDate = new Date(ci.checked_in_at)
          .toISOString()
          .split('T')[0];
        return checkInDate === date;
      }).length;
      return { date, count };
    });
  }, [checkIns]);

  // Calculate monthly check-ins by week
  const monthlyCheckIns = useMemo(() => {
    if (!checkIns || checkIns.length === 0) {
      return [
        { week: 'Sem 1', count: 0 },
        { week: 'Sem 2', count: 0 },
        { week: 'Sem 3', count: 0 },
        { week: 'Sem 4', count: 0 },
      ];
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const weeks = [
      {
        week: 'Sem 1',
        start: new Date(startOfMonth),
        end: new Date(startOfMonth.getTime() + 6 * 24 * 60 * 60 * 1000),
      },
      {
        week: 'Sem 2',
        start: new Date(startOfMonth.getTime() + 7 * 24 * 60 * 60 * 1000),
        end: new Date(startOfMonth.getTime() + 13 * 24 * 60 * 60 * 1000),
      },
      {
        week: 'Sem 3',
        start: new Date(startOfMonth.getTime() + 14 * 24 * 60 * 60 * 1000),
        end: new Date(startOfMonth.getTime() + 20 * 24 * 60 * 60 * 1000),
      },
      {
        week: 'Sem 4',
        start: new Date(startOfMonth.getTime() + 21 * 24 * 60 * 60 * 1000),
        end: new Date(startOfMonth.getTime() + 27 * 24 * 60 * 60 * 1000),
      },
    ];

    return weeks.map((week) => {
      const count = checkIns.filter((ci) => {
        const checkInDate = new Date(ci.checked_in_at);
        return checkInDate >= week.start && checkInDate <= week.end;
      }).length;
      return { week: week.week, count };
    });
  }, [checkIns]);

  return {
    currentGraduation,
    graduationHistory,
    monthlyStats,
    weeklyCheckIns,
    monthlyCheckIns,
    loading,
    error,
    refetch: fetchGraduationHistory,
  };
}

async function getAccessToken(): Promise<string | null> {
  try {
    const AsyncStorage = (
      await import('@react-native-async-storage/async-storage')
    ).default;
    const sessionData = await AsyncStorage.getItem('@gonjiu:session');
    if (!sessionData) return null;
    const session = JSON.parse(sessionData);
    return session.accessToken || null;
  } catch (error) {
    console.error('Error getting access token:', error);
    return null;
  }
}
