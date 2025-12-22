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

export function useClassOccurrence(classOccurrenceId: string | null) {
  const { user, isAuthenticated } = useAuth();
  const [classOccurrence, setClassOccurrence] =
    useState<ClassOccurrenceWithClass | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClassOccurrence = useCallback(async () => {
    if (!isAuthenticated || !user || !classOccurrenceId) {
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

      const response = await fetch(
        `${API_URL}/class-occurrences/${classOccurrenceId}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Aula não encontrada');
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Erro ao buscar aula');
      }

      const data: ClassOccurrenceWithClass = await response.json();
      setClassOccurrence(data);
    } catch (err: any) {
      console.error('Error fetching class occurrence:', err);
      setError(err.message || 'Erro ao carregar aula');
      setClassOccurrence(null);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, classOccurrenceId]);

  useEffect(() => {
    fetchClassOccurrence();
  }, [fetchClassOccurrence]);

  return {
    classOccurrence,
    loading,
    error,
    refetch: fetchClassOccurrence,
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
