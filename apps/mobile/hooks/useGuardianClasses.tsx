import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { useStudentContext } from '../contexts/StudentContext';
import { apiRequest } from '../src/utils/apiClient';

export interface ClassOccurrence {
  id: string;
  class_id: string;
  occurrence_date: string;
  start_time: string;
  end_time: string;
  classes?: {
    id: string;
    name: string;
    description?: string | null;
  };
}

/**
 * Hook for guardian to view student classes
 * Filters by date range (student_id is handled by API via guardian role)
 */
export function useGuardianClasses(startDate: string, endDate: string) {
  const { user, isAuthenticated } = useAuth();
  const { selectedStudent } = useStudentContext();
  const [classes, setClasses] = useState<ClassOccurrence[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClasses = useCallback(async () => {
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
      const response = await apiRequest<ClassOccurrence[]>(
        `/class-occurrences?startDate=${startDate}&endDate=${endDate}`,
        { method: 'GET' }
      );

      if (!response.ok) {
        throw new Error('Erro ao buscar aulas');
      }

      setClasses(response.data || []);
    } catch (err: any) {
      console.error('Error fetching guardian classes:', err);
      setError(err.message || 'Erro ao carregar aulas');
      setClasses([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, selectedStudent, startDate, endDate]);

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  return {
    classes,
    loading,
    error,
    refetch: fetchClasses,
  };
}
