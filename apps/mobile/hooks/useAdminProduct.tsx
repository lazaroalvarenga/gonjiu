import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { Product, Price } from '@gonjiu/types';
import { apiRequest } from '../src/utils/apiClient';

export interface ProductWithPrices extends Product {
  prices?: Price[];
}

/**
 * Hook for admin to get a single product by ID with its prices
 */
export function useAdminProduct(productId: string | null) {
  const { user, isAuthenticated } = useAuth();
  const [product, setProduct] = useState<ProductWithPrices | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProduct = useCallback(async () => {
    if (!isAuthenticated || !user || user.role !== 'admin' || !productId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Fetch product
      const productResponse = await apiRequest<Product>(
        `/products/${productId}`,
        {
          method: 'GET',
        }
      );

      if (!productResponse.ok) {
        throw new Error('Erro ao buscar produto');
      }

      // Product already includes prices from the API
      const productData = productResponse.data as ProductWithPrices;
      setProduct(productData);
    } catch (err: any) {
      console.error('Error fetching product:', err);
      setError(err.message || 'Erro ao carregar produto');
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, productId]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  return {
    product,
    loading,
    error,
    refetch: fetchProduct,
  };
}
