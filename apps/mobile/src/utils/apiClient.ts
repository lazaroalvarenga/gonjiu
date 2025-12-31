/**
 * Centralized API client with error handling, timeout, and network detection
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApiUrl } from '../config/api';
import {
  fetchWithTimeout,
  handleHttpError,
  isNetworkError,
  isTimeoutError,
  handleUnauthorized,
} from './errorHandler';
import { isOffline } from './networkStatus';
import { Alert } from 'react-native';
import { API_CONFIG, STORAGE_KEYS } from '../constants';
import { logger } from './logger';

const API_URL = getApiUrl();
const DEFAULT_TIMEOUT = API_CONFIG.TIMEOUT.DEFAULT;

export interface ApiRequestOptions extends RequestInit {
  timeout?: number;
  showErrorAlert?: boolean;
  skipAuth?: boolean;
}

export interface ApiResponse<T = any> {
  data: T;
  status: number;
  ok: boolean;
}

/**
 * Get access token from storage
 */
async function getAccessToken(): Promise<string | null> {
  try {
    const sessionData = await AsyncStorage.getItem(STORAGE_KEYS.SESSION);
    if (!sessionData) return null;
    const session = JSON.parse(sessionData);
    return session.accessToken || null;
  } catch (error) {
    logger.error('Error getting access token', error);
    return null;
  }
}

/**
 * Centralized API request function with error handling
 */
export async function apiRequest<T = any>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<ApiResponse<T>> {
  const {
    timeout = DEFAULT_TIMEOUT,
    showErrorAlert = false,
    skipAuth = false,
    headers = {},
    ...fetchOptions
  } = options;

  // Check if offline
  const offline = await isOffline();
  if (offline) {
    const error =
      'Sem conexão com a internet. Verifique sua conexão e tente novamente.';
    if (showErrorAlert) {
      Alert.alert('Sem Conexão', error);
    }
    throw new Error(error);
  }

  // Get access token if not skipping auth
  let accessToken: string | null = null;
  if (!skipAuth) {
    accessToken = await getAccessToken();
    if (!accessToken) {
      const error = 'Sessão não encontrada. Faça login novamente.';
      if (showErrorAlert) {
        Alert.alert('Erro de Autenticação', error);
      }
      throw new Error(error);
    }
  }

  // Build headers
  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };

  if (accessToken) {
    requestHeaders['Authorization'] = `Bearer ${accessToken}`;
  }

  try {
    const url = endpoint.startsWith('http')
      ? endpoint
      : `${API_URL}${endpoint}`;
    const response = await fetchWithTimeout(
      url,
      {
        ...fetchOptions,
        headers: requestHeaders,
      },
      timeout
    );

    // Handle HTTP errors
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorDetails = handleHttpError(response.status, errorData);

      // Handle 401 - Unauthorized
      if (response.status === 401) {
        await handleUnauthorized();
        throw new Error(errorDetails.message);
      }

      // Show alert if requested
      if (showErrorAlert) {
        Alert.alert('Erro', errorDetails.message);
      }

      throw new Error(errorDetails.message);
    }

    // Handle 204 No Content (common for DELETE requests)
    if (response.status === 204) {
      return {
        data: null,
        status: response.status,
        ok: response.ok,
      };
    }

    // Check if response has content
    const contentType = response.headers.get('content-type');
    const hasContent = contentType && contentType.includes('application/json');

    let data = null;
    if (hasContent) {
      const text = await response.text();
      if (text) {
        try {
          data = JSON.parse(text);
        } catch {
          data = text;
        }
      }
    }

    return {
      data,
      status: response.status,
      ok: response.ok,
    };
  } catch (error: any) {
    // Handle network errors
    if (isNetworkError(error)) {
      const errorMessage =
        'Sem conexão com a internet. Verifique sua conexão e tente novamente.';
      if (showErrorAlert) {
        Alert.alert('Sem Conexão', errorMessage);
      }
      throw new Error(errorMessage);
    }

    // Handle timeout errors
    if (isTimeoutError(error)) {
      const errorMessage =
        error.message || 'A requisição está demorando mais que o esperado.';
      if (showErrorAlert) {
        Alert.alert('Timeout', errorMessage);
      }
      throw new Error(errorMessage);
    }

    // Re-throw other errors
    throw error;
  }
}

/**
 * Convenience methods for common HTTP verbs
 */
export const api = {
  get: <T = any>(endpoint: string, options?: ApiRequestOptions) =>
    apiRequest<T>(endpoint, { ...options, method: 'GET' }),

  post: <T = any>(endpoint: string, body?: any, options?: ApiRequestOptions) =>
    apiRequest<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    }),

  patch: <T = any>(endpoint: string, body?: any, options?: ApiRequestOptions) =>
    apiRequest<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    }),

  put: <T = any>(endpoint: string, body?: any, options?: ApiRequestOptions) =>
    apiRequest<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    }),

  delete: <T = any>(endpoint: string, options?: ApiRequestOptions) =>
    apiRequest<T>(endpoint, { ...options, method: 'DELETE' }),
};
