import { useState } from 'react';
import { apiRequest } from '../src/utils/apiClient';
import {
  SendRetentionMessagePayload,
  SendRetentionMessageResponse,
} from '@gonjiu/types';

export function useSendRetentionMessage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (
    payload: SendRetentionMessagePayload
  ): Promise<{
    success: boolean;
    data?: SendRetentionMessageResponse;
    error?: string;
  }> => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest<SendRetentionMessageResponse>(
        '/retention/send-message',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok || !response.data) {
        const errorMessage =
          response.data?.errors?.[0]?.error ||
          'Falha ao enviar mensagens de retenção';
        setError(errorMessage);
        return { success: false, error: errorMessage };
      }

      return { success: true, data: response.data };
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  return {
    sendMessage,
    loading,
    error,
  };
}
