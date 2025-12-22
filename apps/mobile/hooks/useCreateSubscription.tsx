import { useState } from 'react';
import { useAuth } from './useAuth';
import { CreateSubscription } from '@gonjiu/types';
import { apiRequest } from '../src/utils/apiClient';

export function useCreateSubscription() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createSubscription = async (
    data: CreateSubscription
  ): Promise<{ success: boolean; subscriptionId?: string; error?: string }> => {
    if (!user || user.role !== 'admin') {
      return { success: false, error: 'Acesso negado' };
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest('/subscriptions', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = response.data as { error?: string };
        throw new Error(errorData?.error || 'Erro ao criar assinatura');
      }

      const subscriptionData = response.data as { id: string };
      return { success: true, subscriptionId: subscriptionData.id };
    } catch (err: any) {
      const errorMessage = err.message || 'Erro ao criar assinatura';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  return {
    createSubscription,
    loading,
    error,
  };
}
