import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { Profile } from '@gonjiu/types';
import { apiRequest } from '../src/utils/apiClient';

export interface Student extends Profile {
  role: 'student';
}

/**
 * Hook for admin to get a single student by ID
 */
export function useStudent(studentId: string | null) {
  const { user, isAuthenticated } = useAuth();
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStudent = useCallback(async () => {
    if (!isAuthenticated || !user || user.role !== 'admin' || !studentId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest<Student>(`/profiles/${studentId}`, {
        method: 'GET',
      });

      if (!response.ok) {
        throw new Error('Erro ao buscar aluno');
      }

      setStudent(response.data);
    } catch (err: any) {
      console.error('Error fetching student:', err);
      setError(err.message || 'Erro ao carregar aluno');
      setStudent(null);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, studentId]);

  useEffect(() => {
    fetchStudent();
  }, [fetchStudent]);

  return {
    student,
    loading,
    error,
    refetch: fetchStudent,
  };
}
