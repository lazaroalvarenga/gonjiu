import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApiUrl } from '../src/config/api';

const API_URL = getApiUrl();

// Form schema (adapted from API - excludes company_id which is set by backend)
const configureCompanySchema = z.object({
  name: z.string().min(1, 'Nome da escola é obrigatório'),
  pix_key: z.string().min(1, 'Chave PIX é obrigatória'),
});

type ConfigureCompanyFormData = z.infer<typeof configureCompanySchema>;

export function useConfigureCompany() {
  const [loading, setLoading] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  const form = useForm<ConfigureCompanyFormData>({
    resolver: zodResolver(configureCompanySchema),
    defaultValues: {
      name: '',
      pix_key: '',
    },
  });

  useEffect(() => {
    loadCompany();
  }, []);

  const loadCompany = async () => {
    try {
      const storedSession = await AsyncStorage.getItem('@gonjiu:session');
      if (!storedSession) {
        setError('Não autenticado');
        setLoadingInitial(false);
        return null;
      }

      const session = JSON.parse(storedSession);
      const response = await fetch(`${API_URL}/companies`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Erro ao carregar dados da empresa');
      }

      const company = await response.json();
      form.reset({
        name: company.name || '',
        pix_key: company.pix_key || '',
      });

      // Store logo_url for display (not in form)
      setLogoUrl(company.logo_url || null);
      return company.logo_url || null;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar dados');
      return null;
    } finally {
      setLoadingInitial(false);
    }
  };

  const onSubmit = async (data: ConfigureCompanyFormData) => {
    setLoading(true);
    setError(null);

    try {
      const storedSession = await AsyncStorage.getItem('@gonjiu:session');
      if (!storedSession) {
        setError('Não autenticado');
        setLoading(false);
        return;
      }

      const session = JSON.parse(storedSession);
      const response = await fetch(`${API_URL}/companies`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: data.name.trim(),
          pix_key: data.pix_key.trim(),
        }),
      });

      if (!response.ok) {
        const responseData = await response.json();
        throw new Error(responseData.error || 'Erro ao salvar dados');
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
    loadingInitial,
    error,
    logoUrl,
    setLogoUrl,
    refetch: loadCompany,
  };
}
