import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { Class } from '@gonjiu/types';
import { apiRequest } from '../src/utils/apiClient';

/**
 * Hook for admin to list all classes in their company
 */
export function useAdminClasses(active?: boolean) {
  const { user, isAuthenticated } = useAuth();
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClasses = useCallback(async () => {
    if (!isAuthenticated || !user || user.role !== 'admin') {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const endpoint =
        active !== undefined ? `/classes?active=${active}` : '/classes';

      const response = await apiRequest<Class[]>(endpoint, {
        method: 'GET',
      });

      if (!response.ok) {
        throw new Error('Erro ao buscar aulas');
      }

      setClasses(response.data || []);
    } catch (err: any) {
      console.error('Error fetching classes:', err);
      setError(err.message || 'Erro ao carregar aulas');
      setClasses([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, active]);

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
