/**
 * Application constants
 * Centralized constants to avoid magic strings and numbers
 */

/**
 * Time constants
 */
export const TIME_CONSTANTS = {
  END_OF_DAY_HOURS: 23,
  END_OF_DAY_MINUTES: 59,
  END_OF_DAY_SECONDS: 59,
  END_OF_DAY_MS: 999,
} as const;

/**
 * Subscription status constants
 */
export const SUBSCRIPTION_STATUS = {
  ACTIVE: 'active',
  PAST_DUE: 'past_due',
  CANCELED: 'canceled',
  UNPAID: 'unpaid',
} as const;

/**
 * Invoice status constants
 */
export const INVOICE_STATUS = {
  OPEN: 'open',
  PAID: 'paid',
  OVERDUE: 'overdue',
  CANCELED: 'canceled',
} as const;

/**
 * User roles
 */
export const USER_ROLES = {
  STUDENT: 'student',
  GUARDIAN: 'guardian',
  ADMIN: 'admin',
  PROFESSOR: 'professor',
} as const;

/**
 * API configuration
 */
export const API_CONFIG = {
  TIMEOUT: {
    DEFAULT: 15000, // 15 seconds
    UPLOAD: 60000, // 60 seconds
    DOWNLOAD: 30000, // 30 seconds
  },
  RETRY: {
    MAX_ATTEMPTS: 3,
    DELAY: 1000, // 1 second
  },
} as const;

/**
 * Storage keys
 */
export const STORAGE_KEYS = {
  SESSION: '@gonjiu:session',
  SELECTED_STUDENT: '@gonjiu:selectedStudent',
} as const;

/**
 * Date formats
 */
export const DATE_FORMATS = {
  ISO: 'YYYY-MM-DD',
  BRAZILIAN: 'DD/MM/YYYY',
  BRAZILIAN_WITH_TIME: 'DD/MM/YYYY HH:mm',
} as const;

