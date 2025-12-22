import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { Invoice } from '@gonjiu/types';
import { getApiUrl } from '../src/config/api';

const API_URL = getApiUrl();

export interface InvoiceWithSubscription extends Invoice {
  subscriptions?: {
    profile_id: string;
    prices?: {
      id: string;
      amount: number;
      products?: {
        id: string;
        name: string;
      };
    };
  };
}

export function useInvoices() {
  const { user, isAuthenticated } = useAuth();
  const [invoices, setInvoices] = useState<InvoiceWithSubscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInvoices = useCallback(async () => {
    if (!isAuthenticated || !user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const accessToken = await getAccessToken();
      if (!accessToken) {
        throw new Error('Não autenticado');
      }

      const response = await fetch(`${API_URL}/invoices`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Erro ao buscar faturas');
      }

      const data: InvoiceWithSubscription[] = await response.json();
      setInvoices(data);
    } catch (err: any) {
      console.error('Error fetching invoices:', err);
      setError(err.message || 'Erro ao carregar faturas');
      // Keep empty array on error, don't use mocks
      setInvoices([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  return {
    invoices,
    loading,
    error,
    refetch: fetchInvoices,
  };
}

async function getAccessToken(): Promise<string | null> {
  try {
    const AsyncStorage = (
      await import('@react-native-async-storage/async-storage')
    ).default;
    const sessionData = await AsyncStorage.getItem('@gonjiu:session');
    if (!sessionData) return null;
    const session = JSON.parse(sessionData);
    return session.accessToken || null;
  } catch (error) {
    console.error('Error getting access token:', error);
    return null;
  }
}
