import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { apiRequest } from '../src/utils/apiClient';
import { useAuth } from './useAuth';

// Simplified form schema (no price/subscription)
const createStudentFormSchema = z.object({
  full_name: z.string().min(1, 'Nome completo é obrigatório'),
  email: z.string().email('Email inválido'),
  phone: z.string().optional(),
  birth_date: z
    .string()
    .optional()
    .refine(
      (val) => !val || val === '' || /^\d{4}-\d{2}-\d{2}$/.test(val),
      'Data inválida (use YYYY-MM-DD)'
    ),
});

type CreateStudentFormData = z.infer<typeof createStudentFormSchema>;

export function useCreateStudentSimple() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<CreateStudentFormData>({
    resolver: zodResolver(createStudentFormSchema),
    defaultValues: {
      full_name: '',
      email: '',
      phone: '',
      birth_date: '',
    },
  });

  const onSubmit = async (data: CreateStudentFormData) => {
    setLoading(true);
    setError(null);

    try {
      if (!user) {
        throw new Error('Não autenticado');
      }

      // Generate a random password (user will use OTP for login)
      const randomPassword =
        Math.random().toString(36).slice(-12) +
        Math.random().toString(36).slice(-12) +
        'A1!';

      // Create student profile (no subscription - admin can add later)
      const response = await apiRequest('/profiles', {
        method: 'POST',
        body: {
          email: data.email.trim(),
          full_name: data.full_name.trim(),
          role: 'student',
          phone: data.phone?.trim() || null,
          birth_date: data.birth_date || null,
          password: randomPassword, // Random password - user will use OTP
        },
      });

      if (!response.ok) {
        throw new Error(response.error || 'Erro ao criar aluno');
      }

      return true; // Success
    } catch (err: any) {
      setError(err.message || 'Erro ao salvar');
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
