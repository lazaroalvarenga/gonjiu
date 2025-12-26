/**
 * Invoices API service
 * Centralized API calls for invoices
 */

import { apiRequest } from '../../utils/apiClient';
import type { Invoice, UpdateInvoice } from '@gonjiu/types';

export interface InvoiceFilters {
  profileId?: string;
  subscriptionId?: string;
  status?: 'open' | 'paid' | 'overdue' | 'canceled';
  startDate?: string;
  endDate?: string;
}

/**
 * Get list of invoices
 */
export async function getInvoices(
  filters?: InvoiceFilters
): Promise<Invoice[]> {
  const params = new URLSearchParams();
  
  if (filters?.profileId) {
    params.append('profileId', filters.profileId);
  }
  if (filters?.subscriptionId) {
    params.append('subscriptionId', filters.subscriptionId);
  }
  if (filters?.status) {
    params.append('status', filters.status);
  }
  if (filters?.startDate) {
    params.append('startDate', filters.startDate);
  }
  if (filters?.endDate) {
    params.append('endDate', filters.endDate);
  }

  const queryString = params.toString();
  const endpoint = queryString ? `/invoices?${queryString}` : '/invoices';

  const response = await apiRequest<Invoice[]>(endpoint, {
    method: 'GET',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch invoices');
  }

  return response.data;
}

/**
 * Get a single invoice by ID
 */
export async function getInvoice(invoiceId: string): Promise<Invoice> {
  const response = await apiRequest<Invoice>(`/invoices/${invoiceId}`, {
    method: 'GET',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch invoice');
  }

  return response.data;
}

/**
 * Update an invoice
 */
export async function updateInvoice(
  invoiceId: string,
  data: UpdateInvoice
): Promise<Invoice> {
  const response = await apiRequest<Invoice>(`/invoices/${invoiceId}`, {
    method: 'PATCH',
    body: data,
  });

  if (!response.ok) {
    throw new Error('Failed to update invoice');
  }

  return response.data;
}

/**
 * Invoices service object
 */
export const invoicesService = {
  list: getInvoices,
  get: getInvoice,
  update: updateInvoice,
};

