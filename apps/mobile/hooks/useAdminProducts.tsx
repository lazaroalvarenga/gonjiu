import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { Product, Price } from '@gonjiu/types';
import { apiRequest } from '../src/utils/apiClient';

export interface ProductWithPrices extends Product {
  prices?: Price[];
}

/**
 * Hook for admin to list all products in their company
 */
export function useAdminProducts(active?: boolean) {
  const { user, isAuthenticated } = useAuth();
  const [products, setProducts] = useState<ProductWithPrices[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    if (!isAuthenticated || !user || user.role !== 'admin') {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const endpoint =
        active !== undefined ? `/products?active=${active}` : '/products';

      const response = await apiRequest<ProductWithPrices[]>(endpoint, {
        method: 'GET',
      });

      if (!response.ok) {
        throw new Error('Erro ao buscar produtos');
      }

      setProducts(response.data || []);
    } catch (err: any) {
      console.error('Error fetching products:', err);
      setError(err.message || 'Erro ao carregar produtos');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, active]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return {
    products,
    loading,
    error,
    refetch: fetchProducts,
  };
}
