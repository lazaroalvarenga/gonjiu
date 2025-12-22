import { useState } from 'react';
import { useAuth } from './useAuth';
import { apiRequest } from '../src/utils/apiClient';

export interface UpdatePriceData {
  amount?: number;
  active?: boolean;
}

export function useUpdatePrice() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updatePrice = async (
    priceId: string,
    data: UpdatePriceData
  ): Promise<{ success: boolean; error?: string }> => {
    if (!user || user.role !== 'admin') {
      return { success: false, error: 'Acesso negado' };
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest(`/prices/${priceId}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = response.data as { error?: string };
        throw new Error(errorData?.error || 'Erro ao atualizar preço');
      }

      return { success: true };
    } catch (err: any) {
      const errorMessage = err.message || 'Erro ao atualizar preço';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  return {
    updatePrice,
    loading,
    error,
  };
}
