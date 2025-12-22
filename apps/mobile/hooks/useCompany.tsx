import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { Company } from '@gonjiu/types';
import { getApiUrl } from '../src/config/api';

const API_URL = getApiUrl();

export function useCompany() {
  const { user, isAuthenticated } = useAuth();
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCompany = useCallback(async () => {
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

      const response = await fetch(`${API_URL}/companies`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Erro ao buscar empresa');
      }

      const data: Company = await response.json();
      setCompany(data);
    } catch (err: any) {
      console.error('Error fetching company:', err);
      setError(err.message || 'Erro ao carregar empresa');
      setCompany(null);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    fetchCompany();
  }, [fetchCompany]);

  return {
    company,
    loading,
    error,
    refetch: fetchCompany,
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
