import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApiUrl } from '../src/config/api';

const API_URL = getApiUrl();

// Form schema - accepts price as number (will be converted to cents)
const createProductFormSchema = z.object({
  productName: z.string().min(1, 'Nome do plano é obrigatório'),
  productDescription: z.string().optional(),
  priceAmount: z
    .string()
    .min(1, 'Valor do plano é obrigatório')
    .refine(
      (val) => {
        const numbers = val.replace(/\D/g, '');
        return numbers.length > 0 && parseInt(numbers, 10) > 0;
      },
      {
        message: 'Valor do plano deve ser maior que zero',
      }
    ),
});

type CreateProductFormData = z.infer<typeof createProductFormSchema>;

export function useCreateProduct() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<CreateProductFormData>({
    resolver: zodResolver(createProductFormSchema),
    defaultValues: {
      productName: '',
      productDescription: '',
      priceAmount: '',
    },
  });

  const onSubmit = async (data: CreateProductFormData) => {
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

      // Convert priceAmount (numeric string) to cents
      const numbers = data.priceAmount.replace(/\D/g, '');
      const amountInCents = parseInt(numbers, 10);

      // Create product first
      const productResponse = await fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: data.productName.trim(),
          description: data.productDescription?.trim() || null,
          active: true,
        }),
      });

      if (!productResponse.ok) {
        const responseData = await productResponse.json();
        throw new Error(responseData.error || 'Erro ao criar plano');
      }

      const product = await productResponse.json();

      // Create price for the product
      const priceResponse = await fetch(`${API_URL}/prices`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          product_id: product.id,
          amount: amountInCents,
          currency: 'BRL',
          interval_type: 'month',
          active: true,
        }),
      });

      if (!priceResponse.ok) {
        const responseData = await priceResponse.json();
        throw new Error(responseData.error || 'Erro ao criar preço');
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
