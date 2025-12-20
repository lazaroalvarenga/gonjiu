import React, { useState } from 'react';
import {
  TextInputProps,
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
} from 'react-native';
import { Input } from './Input';

interface PasswordInputProps extends Omit<TextInputProps, 'secureTextEntry'> {
  showToggle?: boolean;
  error?: boolean;
}

export function PasswordInput({
  value,
  onChangeText,
  placeholder,
  showToggle = true,
  error,
  ...props
}: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <View style={styles.container}>
      <Input
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        secureTextEntry={!isVisible}
        error={error}
        style={showToggle && styles.inputWithToggle}
        {...props}
      />
      {showToggle && (
        <TouchableOpacity
          style={styles.toggle}
          onPress={() => setIsVisible(!isVisible)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.eyeText}>{isVisible ? '👁' : '👁‍🗨'}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    position: 'relative',
  },
  inputWithToggle: {
    paddingRight: 48,
  },
  toggle: {
    position: 'absolute',
    right: 0,
    top: 0,
    height: 48, // Base Web: 48px (alinhado com Input)
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  eyeIcon: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyeText: {
    fontSize: 20,
  },
} as const);
