import { useState, useEffect } from 'react';
import { apiRequest } from '../src/utils/apiClient';
import { useAuth } from './useAuth';

export interface ClassOccurrenceCheckIn {
  id: string;
  profile_id: string;
  class_occurrence_id: string;
  checked_in_at: string;
  created_at: string;
  profiles: {
    id: string;
    full_name: string;
    email: string;
    avatar_url: string | null;
  };
}

export interface ClassOccurrenceDetails {
  id: string;
  class_id: string;
  occurrence_date: string;
  start_time: string;
  end_time: string;
  created_at: string;
  check_ins_count: number;
  classes: {
    id: string;
    name: string;
    description: string | null;
    company_id: string;
  };
  check_ins: ClassOccurrenceCheckIn[];
}

export function useClassOccurrence(occurrenceId: string | null) {
  const { isAuthenticated } = useAuth();
  const [occurrence, setOccurrence] = useState<ClassOccurrenceDetails | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOccurrence = async () => {
    if (!isAuthenticated || !occurrenceId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest<ClassOccurrenceDetails>(
        `/class-occurrences/${occurrenceId}`,
        {
          method: 'GET',
        }
      );

      if (!response.ok) {
        throw new Error('Falha ao buscar detalhes da aula');
      }

      setOccurrence(response.data || null);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      setOccurrence(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOccurrence();
  }, [isAuthenticated, occurrenceId]);

  return {
    occurrence,
    loading,
    error,
    refetch: fetchOccurrence,
  };
}
