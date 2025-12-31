import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { Profile } from '@gonjiu/types';
import { apiRequest } from '../src/utils/apiClient';

export interface Student extends Profile {
  role: 'student';
}

/**
 * Hook for admin to list all students in their company
 */
export function useStudents(limit?: number) {
  const { user, isAuthenticated } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStudents = useCallback(async () => {
    if (!isAuthenticated || !user || user.role !== 'admin') {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const queryParams: Record<string, string> = {
        role: 'student',
      };
      if (limit) {
        queryParams.limit = limit.toString();
      }
      const queryString = new URLSearchParams(queryParams).toString();
      const response = await apiRequest<Student[]>(`/profiles?${queryString}`, {
        method: 'GET',
      });

      if (!response.ok) {
        throw new Error('Erro ao buscar alunos');
      }

      setStudents(response.data || []);
    } catch (err: any) {
      console.error('Error fetching students:', err);
      setError(err.message || 'Erro ao carregar alunos');
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  return {
    students,
    loading,
    error,
    refetch: fetchStudents,
  };
}
