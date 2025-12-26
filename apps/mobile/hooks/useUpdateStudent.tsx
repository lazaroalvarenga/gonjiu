import { useState } from 'react';
import { useAuth } from './useAuth';
import { apiRequest } from '../src/utils/apiClient';

export interface UpdateStudentData {
  full_name?: string;
  email?: string;
  phone?: string | null;
  birth_date?: string | null;
  avatar_url?: string | null;
  role?: 'student' | 'guardian' | 'admin';
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
  medical_notes?: string | null;
}

export function useUpdateStudent() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateStudent = async (
    studentId: string,
    data: UpdateStudentData
  ): Promise<{ success: boolean; error?: string }> => {
    if (!user || user.role !== 'admin') {
      return { success: false, error: 'Acesso negado' };
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest(`/profiles/${studentId}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = response.data as { error?: string };
        throw new Error(errorData?.error || 'Erro ao atualizar aluno');
      }

      return { success: true };
    } catch (err: any) {
      const errorMessage = err.message || 'Erro ao atualizar aluno';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  return {
    updateStudent,
    loading,
    error,
  };
}
