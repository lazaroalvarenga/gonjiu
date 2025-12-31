/**
 * Centralized error handling utilities
 * Handles network errors, timeouts, and HTTP status codes
 */

import { Alert } from 'react-native';

export interface ErrorDetails {
  message: string;
  code?: string;
  status?: number;
}

/**
 * Get user-friendly error message from error
 */
export function getErrorMessage(error: any): string {
  if (typeof error === 'string') return error;
  if (error?.message) return error.message;
  if (error?.error) return error.error;
  return 'Ocorreu um erro inesperado. Tente novamente.';
}

/**
 * Handle HTTP errors with appropriate user messages
 */
export function handleHttpError(status: number, errorData?: any): ErrorDetails {
  switch (status) {
    case 401:
      return {
        message: 'Sua sessão expirou. Faça login novamente.',
        code: 'UNAUTHORIZED',
        status: 401,
      };
    case 403:
      return {
        message: 'Você não tem permissão para acessar isso.',
        code: 'FORBIDDEN',
        status: 403,
      };
    case 404:
      return {
        message: 'Recurso não encontrado.',
        code: 'NOT_FOUND',
        status: 404,
      };
    case 500:
      return {
        message: 'Erro no servidor. Tente novamente em alguns instantes.',
        code: 'SERVER_ERROR',
        status: 500,
      };
    case 503:
      return {
        message: 'Serviço temporariamente indisponível.',
        code: 'SERVICE_UNAVAILABLE',
        status: 503,
      };
    default:
      return {
        message: errorData?.error || 'Ocorreu um erro. Tente novamente.',
        status,
      };
  }
}

/**
 * Check if error is a network error
 */
export function isNetworkError(error: any): boolean {
  return (
    error?.message?.includes('Network request failed') ||
    error?.message?.includes('Failed to fetch') ||
    error?.code === 'NETWORK_ERROR'
  );
}

/**
 * Check if error is a timeout
 */
export function isTimeoutError(error: any): boolean {
  return error?.message?.includes('timeout') || error?.code === 'TIMEOUT';
}

/**
 * Create fetch with timeout
 */
export async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeout: number = 15000
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('A requisição está demorando mais que o esperado.');
    }
    throw error;
  }
}

/**
 * Event emitter for session expiration
 * This allows non-React code to notify React components
 */
class SessionExpiredEventEmitter {
  private listeners: Set<() => void> = new Set();

  onSessionExpired(callback: () => void) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  emitSessionExpired() {
    this.listeners.forEach((callback) => callback());
  }
}

export const sessionExpiredEmitter = new SessionExpiredEventEmitter();

/**
 * Handle 401 errors globally - redirect to login
 * This function clears the session and forces navigation to login
 */
export async function handleUnauthorized() {
  const AsyncStorage = (
    await import('@react-native-async-storage/async-storage')
  ).default;

  // Clear session
  const { STORAGE_KEYS } = await import('../constants');
  await AsyncStorage.removeItem(STORAGE_KEYS.SESSION);

  // Emit event to notify useAuth hook
  sessionExpiredEmitter.emitSessionExpired();

  // Show alert and redirect
  // The alert is non-blocking, so navigation happens immediately
  Alert.alert(
    'Sessão Expirada',
    'Sua sessão expirou. Faça login novamente.',
    [
      {
        text: 'OK',
        onPress: () => {
          // Navigation is already handled by useAuth hook
        },
      },
    ],
    { cancelable: false } // Prevent dismissing without action
  );
}
