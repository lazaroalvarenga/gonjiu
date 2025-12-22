import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './useAuth';
import { Invoice } from '@gonjiu/types';
import { apiRequest } from '../src/utils/apiClient';
import { useStudents } from './useStudents';

export interface InvoiceWithStudent extends Invoice {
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
  student?: {
    id: string;
    full_name: string;
    email: string;
  };
}

/**
 * Hook for admin to list all invoices in their company
 * Fetches invoices for all students in the company
 */
export function useAdminInvoices() {
  const { user, isAuthenticated } = useAuth();
  const { students } = useStudents('student');
  const [invoices, setInvoices] = useState<InvoiceWithStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInvoices = useCallback(async () => {
    if (!isAuthenticated || !user || user.role !== 'admin') {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Fetch invoices for all students
      const invoicePromises = students.map(async (student) => {
        try {
          const response = await apiRequest<Invoice[]>(
            `/invoices?profileId=${student.id}`,
            {
              method: 'GET',
            }
          );

          if (response.ok && response.data) {
            return response.data.map((invoice) => ({
              ...invoice,
              student: {
                id: student.id,
                full_name: student.full_name || student.email,
                email: student.email,
              },
            }));
          }
          return [];
        } catch (err) {
          console.error(
            `Error fetching invoices for student ${student.id}:`,
            err
          );
          return [];
        }
      });

      const allInvoices = await Promise.all(invoicePromises);
      const flattened = allInvoices.flat();

      // Sort by due_date descending
      flattened.sort((a, b) => {
        const dateA = new Date(a.due_date).getTime();
        const dateB = new Date(b.due_date).getTime();
        return dateB - dateA;
      });

      setInvoices(flattened);
    } catch (err: any) {
      console.error('Error fetching admin invoices:', err);
      setError(err.message || 'Erro ao carregar faturas');
      setInvoices([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, students]);

  useEffect(() => {
    if (students.length > 0) {
      fetchInvoices();
    } else {
      setLoading(false);
    }
  }, [fetchInvoices, students.length]);

  return {
    invoices,
    loading,
    error,
    refetch: fetchInvoices,
  };
}
