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
export function useStudents(role?: 'student' | 'guardian' | 'admin') {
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
      const endpoint = role ? `/profiles?role=${role}` : '/profiles';

      const response = await apiRequest<Student[]>(endpoint, {
        method: 'GET',
      });

      if (!response.ok) {
        throw new Error('Erro ao buscar alunos');
      }

      // Filter to only students if role filter not provided
      const filtered = role
        ? response.data || []
        : (response.data || []).filter((p) => p.role === 'student');

      setStudents(filtered);
    } catch (err: any) {
      console.error('Error fetching students:', err);
      setError(err.message || 'Erro ao carregar alunos');
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, role]);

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
