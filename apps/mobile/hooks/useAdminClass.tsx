import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { Class } from '@gonjiu/types';
import { apiRequest } from '../src/utils/apiClient';

/**
 * Hook for admin to get a single class by ID
 */
export function useAdminClass(classId: string | null) {
  const { user, isAuthenticated } = useAuth();
  const [classData, setClassData] = useState<Class | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClass = useCallback(async () => {
    if (!isAuthenticated || !user || user.role !== 'admin' || !classId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest<Class>(`/classes/${classId}`, {
        method: 'GET',
      });

      if (!response.ok) {
        throw new Error('Erro ao buscar aula');
      }

      setClassData(response.data);
    } catch (err: any) {
      console.error('Error fetching class:', err);
      setError(err.message || 'Erro ao carregar aula');
      setClassData(null);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, classId]);

  useEffect(() => {
    fetchClass();
  }, [fetchClass]);

  return {
    classData,
    loading,
    error,
    refetch: fetchClass,
  };
}
