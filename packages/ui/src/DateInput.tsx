import React from 'react';
import { Input, InputProps } from './Input';

export interface DateInputProps extends Omit<
  InputProps,
  'onChangeText' | 'value' | 'keyboardType' | 'maxLength'
> {
  value?: string;
  onChangeText?: (text: string) => void;
  /**
   * Date format to use
   * @default 'YYYY-MM-DD'
   */
  format?: 'YYYY-MM-DD' | 'DD/MM/YYYY' | 'MM/DD/YYYY';
  /**
   * If true, returns formatted date (YYYY-MM-DD) in onChangeText callback
   * If false, returns raw input
   * @default true
   */
  returnFormatted?: boolean;
}

// Date mask function (YYYY-MM-DD)
const applyDateMask = (value: string): string => {
  if (!value) return '';
  const numbers = value.replace(/\D/g, '');
  if (numbers.length <= 4) {
    return numbers;
  } else if (numbers.length <= 6) {
    return `${numbers.slice(0, 4)}-${numbers.slice(4)}`;
  } else {
    return `${numbers.slice(0, 4)}-${numbers.slice(4, 6)}-${numbers.slice(6, 8)}`;
  }
};

// Format date to YYYY-MM-DD for saving
const formatDateForSave = (value: string): string => {
  const numbers = value.replace(/\D/g, '');
  if (numbers.length === 8) {
    return `${numbers.slice(0, 4)}-${numbers.slice(4, 6)}-${numbers.slice(6, 8)}`;
  }
  // Return partially formatted or empty
  if (numbers.length >= 4 && numbers.length < 6) {
    return `${numbers.slice(0, 4)}-${numbers.slice(4)}`;
  }
  if (numbers.length >= 6) {
    return `${numbers.slice(0, 4)}-${numbers.slice(4, 6)}-${numbers.slice(6, 8)}`;
  }
  return numbers;
};

/**
 * DateInput component with date mask
 * Formats input as YYYY-MM-DD by default
 *
 * @example
 * ```tsx
 * <DateInput
 *   value={birthDate}
 *   onChangeText={(formatted) => setBirthDate(formatted)}
 *   placeholder="YYYY-MM-DD"
 * />
 * ```
 */
export function DateInput({
  value = '',
  onChangeText,
  format = 'YYYY-MM-DD',
  returnFormatted = true,
  placeholder = 'YYYY-MM-DD',
  ...props
}: DateInputProps) {
  const handleChangeText = (text: string) => {
    if (!onChangeText) return;

    const masked = applyDateMask(text);

    if (returnFormatted && masked.length <= 10) {
      // Return formatted date (YYYY-MM-DD) for form handling
      const formatted = formatDateForSave(masked);
      onChangeText(formatted);
    } else {
      onChangeText(masked);
    }
  };

  return (
    <Input
      {...props}
      value={value ? applyDateMask(value) : ''}
      onChangeText={handleChangeText}
      keyboardType="numeric"
      maxLength={10}
      placeholder={placeholder}
    />
  );
}
