import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApiUrl } from '../src/config/api';

const API_URL = getApiUrl();

// Form schema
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
  price_id: z.string().uuid('Selecione um plano'),
});

type CreateStudentFormData = z.infer<typeof createStudentFormSchema>;

export interface Price {
  id: string;
  amount: number;
  currency: string;
  interval_type: string;
  product: {
    id: string;
    name: string;
    description: string | null;
  };
}

export function useCreateStudent() {
  const [loading, setLoading] = useState(false);
  const [loadingPrices, setLoadingPrices] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [prices, setPrices] = useState<Price[]>([]);

  const form = useForm<CreateStudentFormData>({
    resolver: zodResolver(createStudentFormSchema),
    defaultValues: {
      full_name: '',
      email: '',
      phone: '',
      birth_date: '',
      price_id: '',
    },
  });

  useEffect(() => {
    loadPrices();
  }, []);

  const loadPrices = async () => {
    try {
      const storedSession = await AsyncStorage.getItem('@gonjiu:session');
      if (!storedSession) {
        setError('Não autenticado');
        setLoadingPrices(false);
        return;
      }

      const session = JSON.parse(storedSession);

      // Load products first
      const productsResponse = await fetch(`${API_URL}/products?active=true`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!productsResponse.ok) {
        throw new Error('Erro ao carregar planos');
      }

      const products = await productsResponse.json();

      // Load prices for each product
      const allPrices: Price[] = [];
      for (const product of products) {
        const pricesResponse = await fetch(
          `${API_URL}/prices/product/${product.id}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${session.accessToken}`,
              'Content-Type': 'application/json',
            },
          }
        );

        if (pricesResponse.ok) {
          const productPrices = await pricesResponse.json();
          const activePrices = productPrices.filter((p: any) => p.active);
          for (const price of activePrices) {
            allPrices.push({
              ...price,
              product: {
                id: product.id,
                name: product.name,
                description: product.description,
              },
            });
          }
        }
      }

      setPrices(allPrices);
      if (allPrices.length > 0) {
        form.setValue('price_id', allPrices[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar planos');
    } finally {
      setLoadingPrices(false);
    }
  };

  const onSubmit = async (data: CreateStudentFormData) => {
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

      // Get user's company_id from profile
      const profileResponse = await fetch(`${API_URL}/auth/me`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!profileResponse.ok) {
        throw new Error('Erro ao obter dados do perfil');
      }

      const profile = await profileResponse.json();

      // Generate a random password (user will use OTP for login)
      const randomPassword =
        Math.random().toString(36).slice(-12) +
        Math.random().toString(36).slice(-12) +
        'A1!';

      // Create student profile
      const studentResponse = await fetch(`${API_URL}/profiles`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: data.email.trim(),
          full_name: data.full_name.trim(),
          role: 'student',
          company_id: profile.company_id,
          phone: data.phone?.trim() || null,
          birth_date: data.birth_date || null,
          password: randomPassword, // Random password - user will use OTP
        }),
      });

      if (!studentResponse.ok) {
        const responseData = await studentResponse.json();
        throw new Error(responseData.error || 'Erro ao criar aluno');
      }

      const student = await studentResponse.json();

      // Create subscription
      const now = new Date();
      const nextMonth = new Date(now);
      nextMonth.setMonth(nextMonth.getMonth() + 1);

      const subscriptionResponse = await fetch(`${API_URL}/subscriptions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          profile_id: student.id,
          price_id: data.price_id,
          current_period_start: now.toISOString(),
          current_period_end: nextMonth.toISOString(),
          status: 'active',
        }),
      });

      if (!subscriptionResponse.ok) {
        const responseData = await subscriptionResponse.json();
        throw new Error(responseData.error || 'Erro ao criar assinatura');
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
    loadingPrices,
    error,
    prices,
  };
}
