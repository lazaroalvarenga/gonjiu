import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { apiRequest } from '../src/utils/apiClient';
import { PendingRegistration, ApproveRegistration } from '@gonjiu/types';
import { Alert } from 'react-native';

export function usePendingRegistrations() {
  const { user, isAuthenticated } = useAuth();
  const [registrations, setRegistrations] = useState<PendingRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRegistrations = useCallback(async () => {
    if (!isAuthenticated || !user || user.role !== 'admin') {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest<PendingRegistration[]>(
        '/registrations/pending',
        {
          method: 'GET',
        }
      );

      if (!response.ok) {
        throw new Error('Erro ao buscar cadastros pendentes');
      }

      setRegistrations(response.data || []);
    } catch (err: any) {
      console.error('Error fetching pending registrations:', err);
      setError(err.message || 'Erro ao carregar cadastros pendentes');
      setRegistrations([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    fetchRegistrations();
  }, [fetchRegistrations]);

  const getRegistration = useCallback(
    async (id: string): Promise<PendingRegistration | null> => {
      if (!isAuthenticated || !user) {
        return null;
      }

      try {
        const response = await apiRequest<PendingRegistration>(
          `/registrations/${id}`,
          {
            method: 'GET',
          }
        );

        if (!response.ok) {
          throw new Error('Erro ao buscar cadastro');
        }

        return response.data;
      } catch (err: any) {
        console.error('Error fetching registration:', err);
        Alert.alert('Erro', err.message || 'Erro ao carregar cadastro');
        return null;
      }
    },
    [isAuthenticated, user]
  );

  const approveRegistration = useCallback(
    async (id: string, payload: ApproveRegistration): Promise<boolean> => {
      if (!isAuthenticated || !user) {
        Alert.alert('Erro', 'Usuário não autenticado');
        return false;
      }

      try {
        const response = await apiRequest<{
          success: boolean;
          student_id: string;
          type: string;
        }>(`/registrations/${id}/approve`, {
          method: 'POST',
          body: JSON.stringify(payload),
          showErrorAlert: true,
        });

        if (!response.ok || !response.data?.success) {
          throw new Error('Erro ao aprovar cadastro');
        }

        // Refresh list
        await fetchRegistrations();

        Alert.alert(
          'Sucesso',
          `Cadastro aprovado como ${payload.type === 'student' ? 'aluno' : 'lead'}!`
        );

        return true;
      } catch (err: any) {
        console.error('Error approving registration:', err);
        Alert.alert('Erro', err.message || 'Erro ao aprovar cadastro');
        return false;
      }
    },
    [isAuthenticated, user, fetchRegistrations]
  );

  return {
    registrations,
    loading,
    error,
    refetch: fetchRegistrations,
    getRegistration,
    approveRegistration,
  };
}
