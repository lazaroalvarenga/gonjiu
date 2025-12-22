import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { useStudentContext } from '../contexts/StudentContext';
import { apiRequest } from '../src/utils/apiClient';

export interface CheckIn {
  id: string;
  profile_id: string;
  class_occurrence_id: string;
  checked_in_at: string;
  class_occurrences?: {
    id: string;
    occurrence_date: string;
    start_time: string;
    end_time: string;
    classes?: {
      id: string;
      name: string;
    };
  };
}

/**
 * Hook for guardian to view student check-ins
 * Filters by selected student
 */
export function useGuardianCheckIns() {
  const { user, isAuthenticated } = useAuth();
  const { selectedStudent } = useStudentContext();
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCheckIns = useCallback(async () => {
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
      // API accepts profileId query param
      const response = await apiRequest<CheckIn[]>(
        `/check-ins?profileId=${selectedStudent.id}`,
        { method: 'GET' }
      );

      if (!response.ok) {
        throw new Error('Erro ao buscar check-ins');
      }

      setCheckIns(response.data || []);
    } catch (err: any) {
      console.error('Error fetching guardian check-ins:', err);
      setError(err.message || 'Erro ao carregar check-ins');
      setCheckIns([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, selectedStudent]);

  useEffect(() => {
    fetchCheckIns();
  }, [fetchCheckIns]);

  return {
    checkIns,
    loading,
    error,
    refetch: fetchCheckIns,
  };
}
