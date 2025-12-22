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
 * Hook for admin to get a single subscription by ID
 */
export function useAdminSubscription(subscriptionId: string | null) {
  const { user, isAuthenticated } = useAuth();
  const [subscription, setSubscription] =
    useState<SubscriptionWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSubscription = useCallback(async () => {
    if (!isAuthenticated || !user || user.role !== 'admin' || !subscriptionId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest<SubscriptionWithDetails>(
        `/subscriptions/${subscriptionId}`,
        {
          method: 'GET',
        }
      );

      if (!response.ok) {
        throw new Error('Erro ao buscar assinatura');
      }

      setSubscription(response.data);
    } catch (err: any) {
      console.error('Error fetching subscription:', err);
      setError(err.message || 'Erro ao carregar assinatura');
      setSubscription(null);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, subscriptionId]);

  useEffect(() => {
    fetchSubscription();
  }, [fetchSubscription]);

  return {
    subscription,
    loading,
    error,
    refetch: fetchSubscription,
  };
}
