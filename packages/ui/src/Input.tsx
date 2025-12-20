import React, { useState } from 'react';
import { TextInput, TextInputProps, StyleSheet, View } from 'react-native';

interface InputProps extends TextInputProps {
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
    <View style={styles.container}>
      <TextInput
        style={[
          styles.input,
          isFocused && styles.inputFocused,
          error && styles.inputError,
          style,
        ]}
        placeholderTextColor="#9CA3AF" // Slate 400
        onFocus={handleFocus}
        onBlur={handleBlur}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  input: {
    fontSize: 16, // Base Web: 16px
    height: 48, // Base Web: 48px
    paddingHorizontal: 12, // Base Web: 12px
    paddingVertical: 12, // Base Web: 12px
    color: '#000000',
    borderWidth: 1, // Base Web: borda completa
    borderColor: '#E5E7EB', // Slate 200
    borderRadius: 6, // Base Web: 6px
    backgroundColor: '#FFFFFF',
  },
  inputFocused: {
    borderColor: '#000000', // Black quando focado
    borderWidth: 2, // Mais espessa quando focado
  },
  inputError: {
    borderColor: '#EF4444', // Red 500
    color: '#EF4444',
  },
} as const);
