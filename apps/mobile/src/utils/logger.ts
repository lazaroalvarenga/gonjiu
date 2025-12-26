/**
 * Centralized logging utility
 * Replaces console.log/error/warn with structured logging
 */

const isDev = __DEV__;

export const logger = {
  /**
   * Log debug information (only in development)
   */
  log: (...args: any[]) => {
    if (isDev) {
      console.log('[LOG]', ...args);
    }
  },

  /**
   * Log errors (always logged, even in production)
   */
  error: (message: string, error?: any, context?: Record<string, any>) => {
    const errorInfo = {
      message,
      error: error instanceof Error ? {
        name: error.name,
        message: error.message,
        stack: error.stack,
      } : error,
      context,
      timestamp: new Date().toISOString(),
    };

    console.error('[ERROR]', errorInfo);

    // TODO: Integrate with error tracking service (e.g., Sentry)
    // if (!isDev) {
    //   Sentry.captureException(error, { extra: context });
    // }
  },

  /**
   * Log warnings (only in development)
   */
  warn: (message: string, context?: Record<string, any>) => {
    if (isDev) {
      console.warn('[WARN]', message, context || '');
    }
  },

  /**
   * Log info messages (only in development)
   */
  info: (message: string, context?: Record<string, any>) => {
    if (isDev) {
      console.info('[INFO]', message, context || '');
    }
  },
};

