import { useState, useCallback } from 'react';
import { useAuth } from './useAuth';
import { UpdateProfile } from '@gonjiu/types';
import { getApiUrl } from '../src/config/api';

const API_URL = getApiUrl();

export function useUpdateProfile() {
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateProfile = useCallback(
    async (data: UpdateProfile) => {
      if (!user) {
        setError('Usuário não autenticado');
        return { success: false, error: 'Usuário não autenticado' };
      }

      setLoading(true);
      setError(null);

      try {
        const AsyncStorage = (
          await import('@react-native-async-storage/async-storage')
        ).default;
        const sessionData = await AsyncStorage.getItem('@gonjiu:session');
        if (!sessionData) {
          throw new Error('Sessão não encontrada');
        }
        const session = JSON.parse(sessionData);
        const accessToken = session.accessToken;

        const response = await fetch(`${API_URL}/profiles/me`, {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || 'Erro ao atualizar perfil');
        }

        const updatedProfile = await response.json();

        // Refresh user data
        await refreshUser();

        return { success: true, profile: updatedProfile };
      } catch (err: any) {
        console.error('Error updating profile:', err);
        const errorMessage = err.message || 'Erro ao atualizar perfil';
        setError(errorMessage);
        return { success: false, error: errorMessage };
      } finally {
        setLoading(false);
      }
    },
    [user, refreshUser]
  );

  return {
    updateProfile,
    loading,
    error,
  };
}
