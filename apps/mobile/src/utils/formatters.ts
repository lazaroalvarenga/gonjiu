/**
 * Centralized formatters for dates, currency, phone numbers, etc.
 * Reusable across the entire application
 */

/**
 * Format currency value (stored in cents) to Brazilian Real
 */
export function formatCurrency(
  amount: number,
  currency: string = 'BRL'
): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency,
  }).format(amount / 100);
}

/**
 * Format currency value (already in reais) to Brazilian Real
 */
export function formatCurrencyFromReais(
  amount: number,
  currency: string = 'BRL'
): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency,
  }).format(amount);
}

/**
 * Get month name in Portuguese (capitalized)
 */
export function getMonthName(date: Date = new Date()): string {
  const monthName = date.toLocaleDateString('pt-BR', { month: 'long' });
  return monthName.charAt(0).toUpperCase() + monthName.slice(1);
}

/**
 * Format date to Brazilian format
 */
export function formatDate(
  date: string | Date,
  options: {
    format?: 'short' | 'long' | 'full';
    includeTime?: boolean;
  } = {}
): string {
  const { format = 'short', includeTime = false } = options;
  const dateObj = typeof date === 'string' ? new Date(date) : date;

  if (isNaN(dateObj.getTime())) {
    return 'Data inválida';
  }

  const dateOptions: Intl.DateTimeFormatOptions = {
    timeZone: 'America/Sao_Paulo',
  };

  if (format === 'short') {
    dateOptions.day = '2-digit';
    dateOptions.month = 'short';
    dateOptions.year = 'numeric';
  } else if (format === 'long') {
    dateOptions.day = '2-digit';
    dateOptions.month = 'long';
    dateOptions.year = 'numeric';
  } else if (format === 'full') {
    dateOptions.weekday = 'long';
    dateOptions.day = '2-digit';
    dateOptions.month = 'long';
    dateOptions.year = 'numeric';
  }

  if (includeTime) {
    dateOptions.hour = '2-digit';
    dateOptions.minute = '2-digit';
  }

  return dateObj.toLocaleDateString('pt-BR', dateOptions);
}

/**
 * Format time string (HH:MM) to Brazilian format
 */
export function formatTime(timeString: string): string {
  const [hours, minutes] = timeString.split(':');
  return `${hours}:${minutes}`;
}

/**
 * Format phone number to Brazilian format
 */
export function formatPhone(phone: string): string {
  // Remove all non-digit characters
  const digits = phone.replace(/\D/g, '');

  // Format based on length
  if (digits.length === 10) {
    // (XX) XXXX-XXXX
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  } else if (digits.length === 11) {
    // (XX) XXXXX-XXXX
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }

  // Return original if doesn't match expected format
  return phone;
}

/**
 * Format relative time (e.g., "2 days ago", "in 3 hours")
 */
export function formatRelativeTime(date: string | Date): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = dateObj.getTime() - now.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (Math.abs(diffDays) > 7) {
    return formatDate(dateObj, { format: 'short' });
  }

  if (Math.abs(diffDays) > 0) {
    const days = Math.abs(diffDays);
    return diffDays > 0
      ? `em ${days} ${days === 1 ? 'dia' : 'dias'}`
      : `${days} ${days === 1 ? 'dia' : 'dias'} atrás`;
  }

  if (Math.abs(diffHours) > 0) {
    const hours = Math.abs(diffHours);
    return diffHours > 0
      ? `em ${hours} ${hours === 1 ? 'hora' : 'horas'}`
      : `${hours} ${hours === 1 ? 'hora' : 'horas'} atrás`;
  }

  if (Math.abs(diffMinutes) > 0) {
    const minutes = Math.abs(diffMinutes);
    return diffMinutes > 0
      ? `em ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`
      : `${minutes} ${minutes === 1 ? 'minuto' : 'minutos'} atrás`;
  }

  return 'agora';
}

/**
 * Format full date with time
 */
export function formatDateTime(date: string | Date): string {
  return formatDate(date, { format: 'short', includeTime: true });
}

/**
 * Get day name in Portuguese
 */
export function getDayName(date: string | Date): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return dateObj.toLocaleDateString('pt-BR', { weekday: 'long' });
}

/**
 * Check if date is today
 */
export function isToday(date: string | Date): boolean {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const today = new Date();
  return (
    dateObj.getDate() === today.getDate() &&
    dateObj.getMonth() === today.getMonth() &&
    dateObj.getFullYear() === today.getFullYear()
  );
}

/**
 * Check if date is tomorrow
 */
export function isTomorrow(date: string | Date): boolean {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return (
    dateObj.getDate() === tomorrow.getDate() &&
    dateObj.getMonth() === tomorrow.getMonth() &&
    dateObj.getFullYear() === tomorrow.getFullYear()
  );
}

/**
 * Get start and end of day
 */
export function getDayRange(date: Date = new Date()) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);

  const end = new Date(date);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

/**
 * Get start and end of week
 */
export function getWeekRange(date: Date = new Date()) {
  const start = new Date(date);
  start.setDate(date.getDate() - date.getDay()); // Sunday
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(start.getDate() + 6); // Saturday
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

/**
 * Format user role to readable Portuguese text
 */
export function formatRole(role: string): string {
  const roleMap: Record<string, string> = {
    student: 'Aluno',
    guardian: 'Responsável',
    admin: 'Administrador',
    professor: 'Professor',
  };

  return roleMap[role.toLowerCase()] || role;
}
