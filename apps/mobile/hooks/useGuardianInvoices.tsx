import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { useStudentContext } from '../contexts/StudentContext';
import { Invoice } from '@gonjiu/types';
import { apiRequest } from '../src/utils/apiClient';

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

/**
 * Hook for guardian to view student invoices
 * Filters by selected student
 */
export function useGuardianInvoices() {
  const { user, isAuthenticated } = useAuth();
  const { selectedStudent } = useStudentContext();
  const [invoices, setInvoices] = useState<InvoiceWithSubscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInvoices = useCallback(async () => {
    if (
      !isAuthenticated ||
      !user ||
      user.role !== 'guardian' ||
      !selectedStudent
    ) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // API accepts profileId query param for guardian
      const response = await apiRequest<InvoiceWithSubscription[]>(
        `/invoices?profileId=${selectedStudent.id}`,
        { method: 'GET' }
      );

      if (!response.ok) {
        throw new Error('Erro ao buscar faturas');
      }

      setInvoices(response.data || []);
    } catch (err: any) {
      console.error('Error fetching guardian invoices:', err);
      setError(err.message || 'Erro ao carregar faturas');
      setInvoices([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, selectedStudent]);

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
