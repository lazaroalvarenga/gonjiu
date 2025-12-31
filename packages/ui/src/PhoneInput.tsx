import React from 'react';
import { Input, InputProps } from './Input';

export interface PhoneInputProps extends Omit<
  InputProps,
  'onChangeText' | 'value' | 'keyboardType' | 'maxLength'
> {
  value?: string;
  onChangeText?: (text: string) => void;
  /**
   * If true, returns only numbers (without mask) in onChangeText callback
   * If false, returns formatted phone with mask
   * @default true
   */
  returnUnmasked?: boolean;
}

// Phone mask function (Brazilian format: (XX) XXXXX-XXXX or (XX) XXXX-XXXX)
const applyPhoneMask = (value: string): string => {
  if (!value) return '';
  const numbers = value.replace(/\D/g, '');
  if (numbers.length <= 10) {
    // 10 digits: (XX) XXXX-XXXX
    return numbers
      .replace(/^(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d)/, '$1-$2');
  } else {
    // 11 digits: (XX) XXXXX-XXXX
    return numbers
      .replace(/^(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2');
  }
};

// Remove mask for saving (only numbers)
const removePhoneMask = (value: string): string => {
  return value.replace(/\D/g, '');
};

/**
 * PhoneInput component with Brazilian phone mask
 * Formats input as (XX) XXXXX-XXXX or (XX) XXXX-XXXX
 *
 * @example
 * ```tsx
 * <PhoneInput
 *   value={phone}
 *   onChangeText={(unmasked) => setPhone(unmasked)}
 *   placeholder="(11) 98765-4321"
 * />
 * ```
 */
export function PhoneInput({
  value = '',
  onChangeText,
  returnUnmasked = true,
  placeholder = '(11) 98765-4321',
  ...props
}: PhoneInputProps) {
  const handleChangeText = (text: string) => {
    if (!onChangeText) return;

    const masked = applyPhoneMask(text);

    if (returnUnmasked) {
      // Return only numbers for form handling
      const unmasked = removePhoneMask(masked);
      onChangeText(unmasked);
    } else {
      // Return formatted phone
      onChangeText(masked);
    }
  };

  return (
    <Input
      {...props}
      value={applyPhoneMask(value)}
      onChangeText={handleChangeText}
      keyboardType="phone-pad"
      maxLength={15}
      placeholder={placeholder}
    />
  );
}
