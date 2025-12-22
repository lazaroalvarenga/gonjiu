import { useState } from 'react';
import { useAuth } from './useAuth';
import { apiRequest } from '../src/utils/apiClient';

export interface UpdateSubscriptionData {
  status?: 'active' | 'past_due' | 'canceled';
  current_period_start?: string;
  current_period_end?: string;
}

export function useUpdateSubscription() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateSubscription = async (
    subscriptionId: string,
    data: UpdateSubscriptionData
  ): Promise<{ success: boolean; error?: string }> => {
    if (!user || user.role !== 'admin') {
      return { success: false, error: 'Acesso negado' };
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest(`/subscriptions/${subscriptionId}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = response.data as { error?: string };
        throw new Error(errorData?.error || 'Erro ao atualizar assinatura');
      }

      return { success: true };
    } catch (err: any) {
      const errorMessage = err.message || 'Erro ao atualizar assinatura';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  return {
    updateSubscription,
    loading,
    error,
  };
}
