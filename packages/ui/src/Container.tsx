import { View, StyleSheet, ViewStyle } from 'react-native';

export interface ContainerProps {
  children: React.ReactNode;
  style?: ViewStyle[];
}

export function Container({ children, style }: ContainerProps) {
  return <View style={[styles.container, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
});
