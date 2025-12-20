import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';

interface StackProps {
  children: React.ReactNode;
  gap?: number;
  style?: ViewStyle;
}

export function Stack({ children, gap = 8, style }: StackProps) {
  return <View style={[styles.container, { gap }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
  },
});

