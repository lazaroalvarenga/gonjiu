import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  TouchableOpacityProps,
  ActivityIndicator,
} from 'react-native';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary';
  size?: 'large' | 'medium';
  fullWidth?: boolean;
  icon?: React.ReactNode;
  loading?: boolean;
}

export function Button({
  title,
  variant = 'primary',
  size = 'large',
  fullWidth = false,
  style,
  disabled,
  icon,
  loading = false,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      style={[
        styles.button,
        styles[size],
        fullWidth && styles.fullWidth,
        styles[variant],
        isDisabled && styles.disabled,
        style,
      ]}
      disabled={isDisabled}
      {...props}
    >
      {loading ? (
        <>
          <ActivityIndicator
            size="small"
            color={variant === 'primary' ? '#FFFFFF' : '#000000'}
          />
          <Text style={[styles.text, styles[`${variant}Text`]]}>{title}</Text>
        </>
      ) : (
        <>
          {icon}
          <Text style={[styles.text, styles[`${variant}Text`]]}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
  },
  large: {
    height: 48,
    paddingHorizontal: 24,
  },
  medium: {
    height: 40,
    paddingHorizontal: 16,
  },
  fullWidth: {
    width: '100%',
  },
  primary: {
    backgroundColor: '#000000',
  },
  secondary: {
    backgroundColor: '#E8E8E8',
  },
  secondaryActive: {
    backgroundColor: '#BBBBBB',
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 20,
  },
  primaryText: {
    color: '#FFFFFF',
  },
  secondaryText: {
    color: '#000000',
  },
} as const);
