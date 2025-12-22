import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { Subscription } from '@gonjiu/types';
import { apiRequest } from '../src/utils/apiClient';

export interface SubscriptionWithDetails extends Subscription {
  prices?: {
    id: string;
    amount: number;
    products?: {
      id: string;
      name: string;
    };
  };
  profiles?: {
    id: string;
    full_name: string;
    email: string;
  };
}

/**
 * Hook for admin to list all subscriptions in their company
 */
export function useAdminSubscriptions(profileId?: string) {
  const { user, isAuthenticated } = useAuth();
  const [subscriptions, setSubscriptions] = useState<SubscriptionWithDetails[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSubscriptions = useCallback(async () => {
    if (!isAuthenticated || !user || user.role !== 'admin') {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const endpoint = profileId
        ? `/subscriptions?profileId=${profileId}`
        : '/subscriptions';

      const response = await apiRequest<SubscriptionWithDetails[]>(endpoint, {
        method: 'GET',
      });

      if (!response.ok) {
        throw new Error('Erro ao buscar assinaturas');
      }

      setSubscriptions(response.data || []);
    } catch (err: any) {
      console.error('Error fetching subscriptions:', err);
      setError(err.message || 'Erro ao carregar assinaturas');
      setSubscriptions([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, profileId]);

  useEffect(() => {
    fetchSubscriptions();
  }, [fetchSubscriptions]);

  return {
    subscriptions,
    loading,
    error,
    refetch: fetchSubscriptions,
  };
}
