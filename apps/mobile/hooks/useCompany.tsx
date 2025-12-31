import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { Company } from '@gonjiu/types';
import { apiRequest } from '../src/utils/apiClient';
import { logger } from '../src/utils/logger';

export function useCompany() {
  const { user, isAuthenticated } = useAuth();
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCompany = useCallback(async () => {
    if (!isAuthenticated || !user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest<Company>('/companies', {
        method: 'GET',
      });

      if (!response.ok) {
        throw new Error('Erro ao buscar empresa');
      }

      setCompany(response.data);
    } catch (err) {
      const error =
        err instanceof Error ? err : new Error('Erro ao carregar empresa');
      logger.error('Error fetching company', error);
      setError(error.message);
      setCompany(null);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    fetchCompany();
  }, [fetchCompany]);

  return {
    company,
    loading,
    error,
    refetch: fetchCompany,
  };
}
