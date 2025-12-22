import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApiUrl } from '../src/config/api';

const API_URL = getApiUrl();

// Form schema (for UI - accepts HH:MM, converts to HH:MM:SS)
const createClassFormSchema = z
  .object({
    name: z.string().min(1, 'Nome da aula é obrigatório'),
    description: z.string().optional(),
    day_of_week: z.number().int().min(0).max(6),
    start_time: z
      .string()
      .regex(/^\d{2}:\d{2}$/, 'Horário de início inválido (use HH:MM)'),
    end_time: z
      .string()
      .regex(/^\d{2}:\d{2}$/, 'Horário de término inválido (use HH:MM)'),
  })
  .refine(
    (data) => {
      const [startHours, startMinutes] = data.start_time.split(':').map(Number);
      const [endHours, endMinutes] = data.end_time.split(':').map(Number);
      const startTotalMinutes = startHours * 60 + startMinutes;
      const endTotalMinutes = endHours * 60 + endMinutes;
      return endTotalMinutes > startTotalMinutes;
    },
    {
      message: 'Horário de término deve ser após o horário de início',
      path: ['end_time'],
    }
  );

type CreateClassFormData = z.infer<typeof createClassFormSchema>;

export function useCreateClass() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<CreateClassFormData>({
    resolver: zodResolver(createClassFormSchema),
    defaultValues: {
      name: '',
      description: '',
      day_of_week: 1, // Monday
      start_time: '',
      end_time: '',
    },
  });

  const onSubmit = async (data: CreateClassFormData) => {
    setLoading(true);
    setError(null);

    try {
      const storedSession = await AsyncStorage.getItem('@gonjiu:session');
      if (!storedSession) {
        setError('Não autenticado');
        setLoading(false);
        return false;
      }

      const session = JSON.parse(storedSession);

      // Convert HH:MM to HH:MM:SS
      const startTimeFormatted = `${data.start_time}:00`;
      const endTimeFormatted = `${data.end_time}:00`;

      const response = await fetch(`${API_URL}/classes`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: data.name.trim(),
          description: data.description?.trim() || null,
          day_of_week: data.day_of_week,
          start_time: startTimeFormatted,
          end_time: endTimeFormatted,
          active: true,
        }),
      });

      if (!response.ok) {
        const responseData = await response.json();
        throw new Error(responseData.error || 'Erro ao criar aula');
      }

      return true; // Success
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    form,
    onSubmit,
    loading,
    error,
  };
}
