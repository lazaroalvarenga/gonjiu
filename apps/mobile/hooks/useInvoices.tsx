import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { Invoice } from '@gonjiu/types';
import {
  invoicesService,
  type InvoiceFilters,
} from '../src/services/api/invoices';
import { logger } from '../src/utils/logger';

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
      const data = await invoicesService.list({ profileId: user.id });
      setInvoices(data as InvoiceWithSubscription[]);
    } catch (err) {
      const error =
        err instanceof Error ? err : new Error('Erro ao carregar faturas');
      logger.error('Error fetching invoices', error);
      setError(error.message);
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
