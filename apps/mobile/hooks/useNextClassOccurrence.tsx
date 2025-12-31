import { useState, useEffect } from 'react';
import { apiRequest } from '../src/utils/apiClient';
import { useAuth } from './useAuth';
import { NextClassOccurrence } from '@gonjiu/ui';

export function useNextClassOccurrence() {
  const { isAuthenticated } = useAuth();
  const [nextClass, setNextClass] = useState<NextClassOccurrence | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNextClass = async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest<NextClassOccurrence | null>(
        '/class-occurrences/next',
        {
          method: 'GET',
        }
      );

      if (!response.ok) {
        throw new Error('Falha ao buscar próxima aula');
      }

      setNextClass(response.data || null);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      setNextClass(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNextClass();
  }, [isAuthenticated]);

  return {
    nextClass,
    loading,
    error,
    refetch: fetchNextClass,
  };
}
