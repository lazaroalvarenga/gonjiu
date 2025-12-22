import React, { useState } from 'react';
import { TextInput, TextInputProps, StyleSheet } from 'react-native';

export interface InputProps extends TextInputProps {
  error?: boolean;
}

export function Input({ style, error, onFocus, onBlur, ...props }: InputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus = (e: any) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  return (
    <TextInput
      style={[
        styles.input,
        isFocused && styles.inputFocused,
        error && styles.inputError,
        style,
      ]}
      placeholderTextColor="#5E5E5E"
      onFocus={handleFocus}
      onBlur={handleBlur}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    fontSize: 16,
    height: 48,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#000000',
    borderWidth: 2,
    borderColor: '#F3F3F3',
    borderRadius: 8,
    backgroundColor: '#F3F3F3',
  },
  inputFocused: {
    borderColor: '#000000',
  },
  inputError: {},
} as const);
