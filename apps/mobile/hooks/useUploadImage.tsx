import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApiUrl } from '../src/config/api';

const API_URL = getApiUrl();

export type UploadType = 'avatar' | 'logo';

export interface UploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

/**
 * Hook for uploading images to Supabase Storage via API
 * Supports avatar and logo uploads
 */
export function useUploadImage() {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Request permissions and pick an image from the device
   */
  const pickImage = async (): Promise<string | null> => {
    try {
      // Request permissions
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        setError(
          'Permissão para acessar galeria negada. Por favor, permita o acesso nas configurações do dispositivo.'
        );
        return null;
      }

      // Pick image
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1], // Square for avatar/logo
        quality: 0.8,
      });

      if (result.canceled) {
        return null;
      }

      const imageUri = result.assets[0].uri;

      // Validate image size (5MB = 5 * 1024 * 1024 bytes)
      const MAX_SIZE = 5 * 1024 * 1024;
      try {
        const response = await fetch(imageUri);
        const blob = await response.blob();
        if (blob.size > MAX_SIZE) {
          setError(
            'Imagem muito grande. Tamanho máximo: 5MB. Por favor, escolha uma imagem menor ou redimensione antes de enviar.'
          );
          return null;
        }
      } catch (sizeError) {
        console.warn('Could not check image size:', sizeError);
        // Continue anyway if we can't check size
      }

      return imageUri;
    } catch (err) {
      console.error('Error picking image:', err);
      const errorMessage =
        err instanceof Error ? err.message : 'Erro ao selecionar imagem';
      setError(errorMessage);
      return null;
    }
  };

  /**
   * Upload image to Supabase Storage via API
   */
  const uploadImage = async (
    type: UploadType,
    imageUri: string
  ): Promise<UploadResult> => {
    setUploading(true);
    setError(null);

    try {
      // Get access token
      const sessionData = await AsyncStorage.getItem('@gonjiu:session');
      if (!sessionData) {
        throw new Error('Sessão não encontrada. Faça login novamente.');
      }
      const session = JSON.parse(sessionData);
      const accessToken = session.accessToken;

      // Create FormData
      const formData = new FormData();

      // Extract filename from URI
      const filename = imageUri.split('/').pop() || `${type}.jpg`;
      const match = /\.(\w+)$/.exec(filename);
      const type_ext = match ? match[1] : 'jpg';
      const mimeType = `image/${type_ext === 'png' ? 'png' : 'jpeg'}`;

      formData.append(type, {
        uri: imageUri,
        type: mimeType,
        name: filename,
      } as any);

      // Upload to API
      const response = await fetch(`${API_URL}/upload/${type}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        let errorMessage = errorData.error || 'Erro ao fazer upload';

        // Provide specific error messages
        if (
          response.status === 413 ||
          errorMessage.includes('tamanho') ||
          errorMessage.includes('size')
        ) {
          errorMessage =
            'Imagem muito grande. Tamanho máximo: 5MB. Por favor, escolha uma imagem menor.';
        } else if (
          response.status === 400 ||
          errorMessage.includes('formato') ||
          errorMessage.includes('format')
        ) {
          errorMessage = 'Formato de imagem não suportado. Use JPG ou PNG.';
        } else if (response.status === 500) {
          errorMessage =
            'Erro no servidor ao fazer upload. Tente novamente em alguns instantes.';
        } else if (response.status === 401) {
          errorMessage = 'Sessão expirada. Faça login novamente.';
        } else if (response.status === 403) {
          errorMessage = 'Você não tem permissão para fazer upload.';
        }

        throw new Error(errorMessage);
      }

      const data = await response.json();
      return {
        success: true,
        url: data.url,
      };
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erro ao fazer upload';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage,
      };
    } finally {
      setUploading(false);
    }
  };

  /**
   * Delete uploaded image
   */
  const deleteImage = async (type: UploadType): Promise<boolean> => {
    setUploading(true);
    setError(null);

    try {
      const sessionData = await AsyncStorage.getItem('@gonjiu:session');
      if (!sessionData) {
        throw new Error('Sessão não encontrada');
      }
      const session = JSON.parse(sessionData);
      const accessToken = session.accessToken;

      const response = await fetch(`${API_URL}/upload/${type}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({
          error: 'Erro ao deletar imagem',
        }));
        throw new Error(errorData.error || 'Erro ao deletar imagem');
      }

      return true;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erro ao deletar imagem';
      setError(errorMessage);
      return false;
    } finally {
      setUploading(false);
    }
  };

  /**
   * Complete flow: pick image and upload
   */
  const pickAndUpload = async (type: UploadType): Promise<UploadResult> => {
    const imageUri = await pickImage();
    if (!imageUri) {
      return { success: false, error: 'Nenhuma imagem selecionada' };
    }

    return uploadImage(type, imageUri);
  };

  return {
    pickImage,
    uploadImage,
    deleteImage,
    pickAndUpload,
    uploading,
    error,
  };
}
