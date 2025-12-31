import React from 'react';
import { View, StyleSheet, ViewStyle, Pressable } from 'react-native';
import { tokens } from './tokens';

export interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'outlined' | 'elevated';
  padding?: 'none' | 'small' | 'medium' | 'large';
  onPress?: () => void;
}

const paddingStyleMap: Record<
  NonNullable<CardProps['padding']>,
  keyof typeof styles
> = {
  none: 'paddingNone',
  small: 'paddingSmall',
  medium: 'paddingMedium',
  large: 'paddingLarge',
};

export function Card({
  children,
  onPress,
  style,
  variant = 'default',
  padding = 'medium',
}: CardProps) {
  const Container = onPress ? Pressable : View;
  return (
    <Container
      onPress={onPress}
      style={[
        styles.card,
        styles[variant],
        styles[paddingStyleMap[padding]],
        style,
      ]}
    >
      {children}
    </Container>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: tokens.borderRadius.large,
  },
  default: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  outlined: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  elevated: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  paddingNone: {
    padding: 0,
  },
  paddingSmall: {
    padding: 12,
  },
  paddingMedium: {
    padding: 16,
  },
  paddingLarge: {
    padding: 24,
  },
});
