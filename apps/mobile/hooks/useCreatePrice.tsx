import { useState } from 'react';
import { useAuth } from './useAuth';
import { CreatePrice } from '@gonjiu/types';
import { apiRequest } from '../src/utils/apiClient';

export function useCreatePrice() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createPrice = async (
    data: CreatePrice
  ): Promise<{ success: boolean; priceId?: string; error?: string }> => {
    if (!user || user.role !== 'admin') {
      return { success: false, error: 'Acesso negado' };
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest('/prices', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = response.data as { error?: string };
        throw new Error(errorData?.error || 'Erro ao criar preço');
      }

      const priceData = response.data as { id: string };
      return { success: true, priceId: priceData.id };
    } catch (err: any) {
      const errorMessage = err.message || 'Erro ao criar preço';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  return {
    createPrice,
    loading,
    error,
  };
}
