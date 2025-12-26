/**
 * Refactored useCheckIns hook using services and base hook
 * This will replace the old useCheckIns.tsx
 */

import { useAsyncResource } from '../src/hooks/useAsyncResource';
import { checkInsService, type CheckInFilters } from '../src/services/api/checkIns';
import { useAuth } from './useAuth';
import type { CheckIn } from '@gonjiu/types';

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

export function useCheckIns(filters?: CheckInFilters) {
  const { user, isAuthenticated } = useAuth();

  const { data, loading, error, refetch } = useAsyncResource<CheckInWithClass[]>({
    fetcher: () => checkInsService.list({
      ...filters,
      profileId: filters?.profileId || user?.id,
    }),
    deps: [user?.id, filters?.profileId, filters?.startDate, filters?.endDate],
    enabled: isAuthenticated && !!user,
    initialData: [],
  });

  return {
    checkIns: data || [],
    loading,
    error: error ? (error instanceof Error ? error.message : 'Erro ao carregar check-ins') : null,
    refetch,
  };
}

