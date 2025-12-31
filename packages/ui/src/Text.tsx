import React from 'react';
import {
  Text as RNText,
  TextProps as RNTextProps,
  StyleSheet,
} from 'react-native';
import { tokens } from './tokens';

interface TextProps extends RNTextProps {
  variant?: 'body' | 'caption' | 'heading' | 'super';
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
    lineHeight: 40,
    color: tokens.colors.text,
  },
  caption: {
    fontSize: 12,
  },
  super: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '600',
    color: tokens.colors.text,
  },
});
