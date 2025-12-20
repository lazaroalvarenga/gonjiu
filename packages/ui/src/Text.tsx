import React from 'react';
import { Text as RNText, TextProps as RNTextProps, StyleSheet } from 'react-native';

interface TextProps extends RNTextProps {
  variant?: 'body' | 'heading' | 'caption';
}

export function Text({ variant = 'body', style, ...props }: TextProps) {
  return <RNText style={[styles[variant], style]} {...props} />;
}

const styles = StyleSheet.create({
  body: {
    fontSize: 16,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  caption: {
    fontSize: 12,
  },
});

