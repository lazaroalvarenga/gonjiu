import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, View, TextInput, TextInputProps } from 'react-native';

const styles = StyleSheet.create({
  container: {
    display: 'flex',
    flexDirection: 'row',
    gap: 6,
  },
  input: {
    flex: 1,
    width: 46,
    height: 48,
    fontSize: 24,
    fontWeight: '500',
    textAlign: 'center',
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
});

export interface InputOtpCodeProps extends Omit<
  TextInputProps,
  'value' | 'onChangeText' | 'onChange'
> {
  /**
   * Number of OTP digits (default: 6)
   */
  length?: number;
  /**
   * Callback when code changes
   */
  onChange?: (code: string) => void;
  /**
   * Callback when all digits are filled
   */
  onComplete?: (code: string) => void;
  /**
   * Show error state
   */
  error?: boolean;
  /**
   * Disable all inputs
   */
  disabled?: boolean;
}

export function InputOtpCode({
  length = 6,
  onChange,
  onComplete,
  error = false,
  disabled = false,
  ...props
}: InputOtpCodeProps) {
  const [code, setCode] = useState<string[]>(Array(length).fill(''));
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const completedCodeRef = useRef<string | null>(null); // Track which code was already completed

  // Update parent when code changes
  useEffect(() => {
    const codeString = code.join('');
    onChange?.(codeString);

    // Auto-complete when all digits are filled
    // Only call onComplete once per code to prevent duplicate API calls
    if (
      codeString.length === length &&
      codeString.split('').every((d) => d !== '') &&
      completedCodeRef.current !== codeString // Only if this code hasn't been completed yet
    ) {
      completedCodeRef.current = codeString; // Mark as completed
      onComplete?.(codeString);
    } else if (codeString.length < length) {
      // Reset completed flag if code is incomplete (user deleted a digit)
      completedCodeRef.current = null;
    }
  }, [code, length, onChange, onComplete]);

  const handleChange = (index: number, value: string) => {
    // Only allow digits
    if (value && !/^\d$/.test(value)) {
      return;
    }

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    // Auto-focus next input when digit is entered
    if (value && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (index: number, key: string) => {
    // Handle backspace - move to previous input if current is empty
    if (key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <View style={styles.container}>
      {code.map((digit, index) => (
        <TextInput
          key={index}
          ref={(ref) => {
            inputRefs.current[index] = ref;
          }}
          style={[styles.input, error && styles.inputError]}
          value={digit}
          onChangeText={(value) => handleChange(index, value)}
          onKeyPress={({ nativeEvent }) =>
            handleKeyPress(index, nativeEvent.key)
          }
          keyboardType="number-pad"
          maxLength={1}
          selectTextOnFocus
          editable={!disabled}
          autoFocus={index === 0}
          {...props}
        />
      ))}
    </View>
  );
}
