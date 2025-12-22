import { useState } from 'react';
import { useAuth } from './useAuth';
import { CreateProduct } from '@gonjiu/types';
import { apiRequest } from '../src/utils/apiClient';

export function useCreateProduct() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createProduct = async (
    data: Omit<CreateProduct, 'company_id'>
  ): Promise<{ success: boolean; productId?: string; error?: string }> => {
    if (!user || user.role !== 'admin' || !user.company_id) {
      return { success: false, error: 'Acesso negado' };
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest('/products', {
        method: 'POST',
        body: JSON.stringify({
          ...data,
          company_id: user.company_id,
        }),
      });

      if (!response.ok) {
        const errorData = response.data as { error?: string };
        throw new Error(errorData?.error || 'Erro ao criar produto');
      }

      const productData = response.data as { id: string };
      return { success: true, productId: productData.id };
    } catch (err: any) {
      const errorMessage = err.message || 'Erro ao criar produto';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  return {
    createProduct,
    loading,
    error,
  };
}
