/**
 * Refactored useInvoices hook using services and base hook
 * This will replace the old useInvoices.tsx
 */

import { useAsyncResource } from '../src/hooks/useAsyncResource';
import { invoicesService, type InvoiceFilters } from '../src/services/api/invoices';
import { useAuth } from './useAuth';
import type { Invoice } from '@gonjiu/types';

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

export function useInvoices(filters?: InvoiceFilters) {
  const { user, isAuthenticated } = useAuth();

  const { data, loading, error, refetch } = useAsyncResource<InvoiceWithSubscription[]>({
    fetcher: () => invoicesService.list({
      ...filters,
      profileId: filters?.profileId || user?.id,
    }),
    deps: [user?.id, filters?.profileId, filters?.status],
    enabled: isAuthenticated && !!user,
    initialData: [],
  });

  return {
    invoices: data || [],
    loading,
    error: error ? (error instanceof Error ? error.message : 'Erro ao carregar faturas') : null,
    refetch,
  };
}

