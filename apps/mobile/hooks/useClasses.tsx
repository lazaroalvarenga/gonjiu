import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { ClassOccurrence } from '@gonjiu/types';
import { getApiUrl } from '../src/config/api';

const API_URL = getApiUrl();

export interface ClassOccurrenceWithClass extends ClassOccurrence {
  classes?: {
    id: string;
    name: string;
    description?: string | null;
  };
}

export function useClasses(startDate?: string, endDate?: string) {
  const { user, isAuthenticated } = useAuth();
  const [classes, setClasses] = useState<ClassOccurrenceWithClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClasses = useCallback(async () => {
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

      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const url = `${API_URL}/class-occurrences${params.toString() ? `?${params.toString()}` : ''}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Erro ao buscar aulas');
      }

      const data: ClassOccurrenceWithClass[] = await response.json();
      setClasses(data);
    } catch (err: any) {
      console.error('Error fetching classes:', err);
      setError(err.message || 'Erro ao carregar aulas');
      setClasses([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, startDate, endDate]);

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  return {
    classes,
    loading,
    error,
    refetch: fetchClasses,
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
