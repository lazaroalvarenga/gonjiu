import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { CheckIn } from '@gonjiu/types';
import { checkInsService } from '../src/services/api';
import { logger } from '../src/utils/logger';

export interface CheckInWithClass extends CheckIn {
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
}

export function useCheckIns() {
  const { user, isAuthenticated } = useAuth();
  const [checkIns, setCheckIns] = useState<CheckInWithClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCheckIns = useCallback(async () => {
    if (!isAuthenticated || !user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await checkInsService.list({ profileId: user.id });
      setCheckIns(data as CheckInWithClass[]);
    } catch (err) {
      const error =
        err instanceof Error ? err : new Error('Erro ao carregar check-ins');
      logger.error('Error fetching check-ins', error);
      setError(error.message);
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
