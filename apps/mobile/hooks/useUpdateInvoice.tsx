import { useState } from 'react';
import { useAuth } from './useAuth';
import { UpdateInvoice } from '@gonjiu/types';
import { apiRequest } from '../src/utils/apiClient';

export function useUpdateInvoice() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateInvoice = async (
    invoiceId: string,
    data: UpdateInvoice
  ): Promise<{ success: boolean; error?: string }> => {
    if (!user || user.role !== 'admin') {
      return { success: false, error: 'Acesso negado' };
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest(`/invoices/${invoiceId}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = response.data as { error?: string };
        throw new Error(errorData?.error || 'Erro ao atualizar fatura');
      }

      return { success: true };
    } catch (err: any) {
      const errorMessage = err.message || 'Erro ao atualizar fatura';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  return {
    updateInvoice,
    loading,
    error,
  };
}
