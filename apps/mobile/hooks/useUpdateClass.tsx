import { useState } from 'react';
import { useAuth } from './useAuth';
import { apiRequest } from '../src/utils/apiClient';

export interface UpdateClassData {
  name?: string;
  description?: string | null;
  day_of_week?: number;
  start_time?: string;
  end_time?: string;
  active?: boolean;
}

export function useUpdateClass() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateClass = async (
    classId: string,
    data: UpdateClassData
  ): Promise<{ success: boolean; error?: string }> => {
    if (!user || user.role !== 'admin') {
      return { success: false, error: 'Acesso negado' };
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest(`/classes/${classId}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = response.data as { error?: string };
        throw new Error(errorData?.error || 'Erro ao atualizar aula');
      }

      return { success: true };
    } catch (err: any) {
      const errorMessage = err.message || 'Erro ao atualizar aula';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  return {
    updateClass,
    loading,
    error,
  };
}
