import { useState, useCallback } from 'react';
import { useAuth } from './useAuth';
import { apiRequest } from '../src/utils/apiClient';
import { CreateInvite, InviteResponse } from '@gonjiu/types';
import { Alert } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Linking, Share } from 'react-native';

export function useInvites() {
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createInvite = useCallback(
    async (payload: CreateInvite): Promise<InviteResponse | null> => {
      if (!isAuthenticated || !user) {
        setError('Usuário não autenticado');
        return null;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await apiRequest<InviteResponse>('/invites', {
          method: 'POST',
          body: JSON.stringify(payload),
          showErrorAlert: true,
        });

        if (!response.ok) {
          throw new Error('Erro ao criar convite');
        }

        return response.data;
      } catch (err: any) {
        console.error('Error creating invite:', err);
        setError(err.message || 'Erro ao criar convite');
        return null;
      } finally {
        setLoading(false);
      }
    },
    [isAuthenticated, user]
  );

  const getPublicInvite =
    useCallback(async (): Promise<InviteResponse | null> => {
      if (!isAuthenticated || !user) {
        setError('Usuário não autenticado');
        return null;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await apiRequest<InviteResponse>('/invites/public', {
          method: 'GET',
          showErrorAlert: true,
        });

        if (!response.ok) {
          throw new Error('Erro ao obter link público');
        }

        return response.data;
      } catch (err: any) {
        console.error('Error getting public invite:', err);
        setError(err.message || 'Erro ao obter link público');
        return null;
      } finally {
        setLoading(false);
      }
    }, [isAuthenticated, user]);

  const copyToClipboard = useCallback(async (text: string) => {
    try {
      await Clipboard.setStringAsync(text);
      Alert.alert('Sucesso', 'Link copiado para a área de transferência!');
    } catch (err) {
      Alert.alert('Erro', 'Não foi possível copiar o link');
    }
  }, []);

  const shareViaWhatsApp = useCallback(async (message: string, url: string) => {
    try {
      const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(message + ' ' + url)}`;
      const canOpen = await Linking.canOpenURL(whatsappUrl);

      if (canOpen) {
        await Linking.openURL(whatsappUrl);
      } else {
        // Fallback para compartilhamento genérico
        await Share.share({
          message: `${message} ${url}`,
          url: url,
        });
      }
    } catch (err) {
      Alert.alert('Erro', 'Não foi possível abrir o WhatsApp');
    }
  }, []);

  const shareInvite = useCallback(
    async (invite: InviteResponse, studentName?: string) => {
      const message = studentName
        ? `Olá ${studentName}! Ficamos felizes em te convidar para nossa academia. Clique no link para se cadastrar:`
        : 'Olá! Ficamos felizes em te convidar para nossa academia. Clique no link para se cadastrar:';

      await shareViaWhatsApp(message, invite.invite_url);
    },
    [shareViaWhatsApp]
  );

  return {
    createInvite,
    getPublicInvite,
    copyToClipboard,
    shareInvite,
    loading,
    error,
  };
}
