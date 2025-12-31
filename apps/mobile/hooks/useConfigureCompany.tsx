import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useEffect } from 'react';
import { useUploadImage } from './useUploadImage';
import { apiRequest } from '../src/utils/apiClient';
import { logger } from '../src/utils/logger';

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
  const {
    pickAndUpload,
    deleteImage,
    uploading: uploadingLogo,
  } = useUploadImage();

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
      const response = await apiRequest<{
        id: string;
        name: string;
        pix_key: string | null;
        logo_url: string | null;
      }>('/companies', {
        method: 'GET',
      });

      if (!response.ok) {
        throw new Error('Erro ao carregar dados da empresa');
      }

      const company = response.data;
      form.reset({
        name: company.name || '',
        pix_key: company.pix_key || '',
      });

      // Store logo_url for display (not in form)
      setLogoUrl(company.logo_url || null);
      return company.logo_url || null;
    } catch (err) {
      const error =
        err instanceof Error ? err : new Error('Erro ao carregar dados');
      logger.error('Error loading company', error);
      setError(error.message);
      return null;
    } finally {
      setLoadingInitial(false);
    }
  };

  const onSubmit = async (data: ConfigureCompanyFormData) => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest<{
        id: string;
        name: string;
        pix_key: string | null;
        logo_url: string | null;
      }>('/companies', {
        method: 'PATCH',
        body: JSON.stringify({
          name: data.name.trim(),
          pix_key: data.pix_key.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error('Erro ao salvar dados');
      }

      // Update logo URL if it was changed
      if (response.data.logo_url !== logoUrl) {
        setLogoUrl(response.data.logo_url);
      }

      return true; // Success
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erro ao salvar');
      logger.error('Error saving company', error);
      setError(error.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Upload company logo
   */
  const uploadLogo = async (): Promise<boolean> => {
    setError(null);
    const result = await pickAndUpload('logo');

    if (result.success && result.url) {
      setLogoUrl(result.url);
      // Update company with new logo URL
      try {
        const response = await apiRequest<{ logo_url: string | null }>(
          '/companies',
          {
            method: 'PATCH',
            body: JSON.stringify({ logo_url: result.url }),
          }
        );

        if (response.ok && response.data) {
          setLogoUrl(response.data.logo_url);
          return true;
        }
      } catch (err) {
        logger.error('Error updating company logo URL', err);
        setError(
          'Logo enviado, mas houve erro ao atualizar. Recarregue a página.'
        );
      }
      return true;
    } else {
      setError(result.error || 'Erro ao fazer upload do logo');
      return false;
    }
  };

  /**
   * Delete company logo
   */
  const deleteLogo = async (): Promise<boolean> => {
    setError(null);
    const success = await deleteImage('logo');

    if (success) {
      setLogoUrl(null);
      return true;
    } else {
      setError('Erro ao remover logo');
      return false;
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
    uploadLogo,
    deleteLogo,
    uploadingLogo,
    refetch: loadCompany,
  };
}
