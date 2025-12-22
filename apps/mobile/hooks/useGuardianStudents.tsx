import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { apiRequest } from '../src/utils/apiClient';

export interface GuardianStudent {
  id: string;
  guardian_id: string;
  student_id: string;
  created_at: string;
  student?: {
    id: string;
    full_name: string;
    email: string;
    avatar_url?: string | null;
  };
}

export function useGuardianStudents() {
  const { user, isAuthenticated } = useAuth();
  const [students, setStudents] = useState<GuardianStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStudents = useCallback(async () => {
    if (!isAuthenticated || !user || user.role !== 'guardian') {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Call /profile-guardians endpoint
      // The API automatically filters by guardian_id when role is 'guardian'
      const response = await apiRequest<GuardianStudent[]>(
        '/profile-guardians',
        {
          method: 'GET',
        }
      );

      if (!response.ok) {
        throw new Error('Erro ao buscar alunos vinculados');
      }

      const relationships = response.data || [];

      // Fetch student details for each relationship
      const studentsWithDetails = await Promise.all(
        relationships.map(async (rel) => {
          try {
            const studentResponse = await apiRequest(
              `/profiles/${rel.student_id}`,
              {
                method: 'GET',
              }
            );

            if (studentResponse.ok && studentResponse.data) {
              return {
                ...rel,
                student: {
                  id: studentResponse.data.id,
                  full_name: studentResponse.data.full_name,
                  email: studentResponse.data.email,
                  avatar_url: studentResponse.data.avatar_url,
                },
              };
            }
            return rel;
          } catch (err) {
            console.error('Error fetching student details:', err);
            return rel;
          }
        })
      );

      setStudents(studentsWithDetails);
    } catch (err: any) {
      console.error('Error fetching guardian students:', err);
      setError(err.message || 'Erro ao carregar alunos vinculados');
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  return {
    students,
    loading,
    error,
    refetch: fetchStudents,
  };
}
