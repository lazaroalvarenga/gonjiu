import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  TouchableOpacityProps,
} from 'react-native';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary';
  size?: 'large' | 'medium';
  fullWidth?: boolean;
}

export function Button({
  title,
  variant = 'primary',
  size = 'large',
  fullWidth = false,
  style,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        styles[size],
        fullWidth && styles.fullWidth,
        styles[variant],
        disabled && styles.disabled,
        style,
      ]}
      disabled={disabled}
      {...props}
    >
      <Text style={[styles.text, styles[`${variant}Text`]]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6, // Base Web: 6px
  },
  large: {
    height: 48, // Base Web: 48px (não 56px)
    paddingHorizontal: 24, // Base Web: 24px
  },
  medium: {
    height: 40, // Base Web: 40px
    paddingHorizontal: 16, // Base Web: 16px
  },
  fullWidth: {
    width: '100%',
  },
  primary: {
    backgroundColor: '#000000', // Black
  },
  secondary: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB', // Slate 200
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: 14, // Base Web: 14px (não 16px)
    fontWeight: '500', // Base Web: Medium (não Semibold)
    lineHeight: 20, // Base Web: 20px
  },
  primaryText: {
    color: '#FFFFFF',
  },
  secondaryText: {
    color: '#000000',
  },
} as const);
