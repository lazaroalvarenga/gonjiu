import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { CheckIn } from '@gonjiu/types';
import { apiRequest } from '../src/utils/apiClient';

export interface CheckInWithClassAndStudent extends CheckIn {
  class_occurrences?: {
    id: string;
    occurrence_date: string;
    start_time: string;
    end_time: string;
    classes?: {
      id: string;
      name: string;
      description?: string | null;
    };
  };
  profiles?: {
    id: string;
    full_name: string;
    email: string;
    avatar_url?: string | null;
  };
}

/**
 * Hook to fetch all check-ins for all students in the company
 * Used by admin and professor views
 */
export function useAllCheckIns() {
  const { user, isAuthenticated } = useAuth();
  const [checkIns, setCheckIns] = useState<CheckInWithClassAndStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCheckIns = useCallback(async () => {
    if (!isAuthenticated || !user) {
      setLoading(false);
      return;
    }

    // Only admin and professor can use this hook
    if (user.role !== 'admin' && user.role !== 'professor') {
      setError(
        'Acesso negado: apenas administradores e professores podem ver todos os check-ins'
      );
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Fetch all check-ins (API will filter by company via RLS)
      // For admin/professor, don't pass profileId to get all check-ins
      const response = await apiRequest<CheckInWithClassAndStudent[]>(
        '/check-ins?all=true'
      );

      if (response.ok && response.data) {
        setCheckIns(response.data);
      } else {
        throw new Error(response.error || 'Erro ao buscar check-ins');
      }
    } catch (err: any) {
      console.error('Error fetching all check-ins:', err);
      setError(err.message || 'Erro ao carregar check-ins');
      setCheckIns([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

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
