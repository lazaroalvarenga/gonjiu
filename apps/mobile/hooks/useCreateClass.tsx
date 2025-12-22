import { useState } from 'react';
import { useAuth } from './useAuth';
import { CreateClass } from '@gonjiu/types';
import { apiRequest } from '../src/utils/apiClient';

export function useCreateClass() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createClass = async (
    data: Omit<CreateClass, 'company_id'>
  ): Promise<{ success: boolean; classId?: string; error?: string }> => {
    if (!user || user.role !== 'admin' || !user.company_id) {
      return { success: false, error: 'Acesso negado' };
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest('/classes', {
        method: 'POST',
        body: JSON.stringify({
          ...data,
          company_id: user.company_id,
        }),
      });

      if (!response.ok) {
        const errorData = response.data as { error?: string };
        throw new Error(errorData?.error || 'Erro ao criar aula');
      }

      const classData = response.data as { id: string };
      return { success: true, classId: classData.id };
    } catch (err: any) {
      const errorMessage = err.message || 'Erro ao criar aula';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  return {
    createClass,
    loading,
    error,
  };
}
