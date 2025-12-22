import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { CheckIn } from '@gonjiu/types';
import { getApiUrl } from '../src/config/api';

const API_URL = getApiUrl();

export interface CheckInWithClass extends CheckIn {
  class_occurrences?: {
    id: string;
    occurrence_date: string;
    start_time: string;
    end_time: string;
    classes?: {
      id: string;
      name: string;
      description?: string | null;
    };
  };
}

export function useCheckIns() {
  const { user, isAuthenticated } = useAuth();
  const [checkIns, setCheckIns] = useState<CheckInWithClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCheckIns = useCallback(async () => {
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

      const response = await fetch(`${API_URL}/check-ins`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Erro ao buscar check-ins');
      }

      const data: CheckInWithClass[] = await response.json();
      setCheckIns(data);
    } catch (err: any) {
      console.error('Error fetching check-ins:', err);
      setError(err.message || 'Erro ao carregar check-ins');
      setCheckIns([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    fetchCheckIns();
  }, [fetchCheckIns]);

  return {
    checkIns,
    loading,
    error,
    refetch: fetchCheckIns,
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
