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

export function useInvoice(invoiceId: string | null) {
  const { user, isAuthenticated } = useAuth();
  const [invoice, setInvoice] = useState<InvoiceWithSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInvoice = useCallback(async () => {
    if (!isAuthenticated || !user || !invoiceId) {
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

      const response = await fetch(`${API_URL}/invoices/${invoiceId}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Fatura não encontrada');
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Erro ao buscar fatura');
      }

      const data: InvoiceWithSubscription = await response.json();
      setInvoice(data);
    } catch (err: any) {
      console.error('Error fetching invoice:', err);
      setError(err.message || 'Erro ao carregar fatura');
      setInvoice(null);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, invoiceId]);

  useEffect(() => {
    fetchInvoice();
  }, [fetchInvoice]);

  return {
    invoice,
    loading,
    error,
    refetch: fetchInvoice,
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
