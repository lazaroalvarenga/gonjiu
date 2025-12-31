import React, { useCallback } from 'react';
import { View, StyleSheet, ViewStyle, Platform } from 'react-native';
import { Text } from './Text';
import { Touchable } from './Touchable';
import { IconBack } from './IconBack';

// SafeAreaView is optional - will use if available
// If not available, will fallback to View with paddingTop
let SafeAreaViewComponent: React.ComponentType<any> | null = null;
try {
  const safeAreaContext = require('react-native-safe-area-context');
  SafeAreaViewComponent = safeAreaContext.SafeAreaView;
} catch {
  // SafeAreaView not available, will use View with paddingTop
}

export interface HeaderProps {
  /**
   * Custom children content - if provided, replaces the center content (title/subtitle)
   * Can be used for custom header layouts
   */
  children?: React.ReactNode;
  /**
   * Custom style
   */
  style?: ViewStyle;
  /**
   * Safe area edges (default: ['top'])
   */
  safeAreaEdges?: ('top' | 'bottom' | 'left' | 'right')[];

  onGoBack?: () => void;
}

/**
 * Header component - flexible header with logo, title, and avatar
 * Based on Uber Base Web design system
 *
 * Supports:
 * - Company logo on left
 * - Back button on left
 * - Custom left content
 * - Centered title/subtitle
 * - User avatar on right
 * - Custom right content
 * - Safe area handling
 */
export function Header({
  children,
  style,
  safeAreaEdges = ['top'],
  onGoBack,
}: HeaderProps) {
  const Container = SafeAreaViewComponent || View;
  const containerProps = SafeAreaViewComponent
    ? { edges: safeAreaEdges }
    : {
        style: [safeAreaEdges.includes('top') && styles.safeAreaTop],
      };

  const handleGoBack = useCallback(() => {
    if (onGoBack) {
      onGoBack();
    }
  }, [onGoBack]);

  return (
    <Container {...containerProps}>
      <View style={[styles.container, style]}>
        {onGoBack && (
          <Touchable
            onPress={handleGoBack}
            style={{
              height: 40,
              width: 40,
              borderRadius: 48,
              backgroundColor: '#E8E8E8',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <IconBack size={24} color="#6B7280" />
          </Touchable>
        )}
        {children}
      </View>
    </Container>
  );
}

export function HeaderTitle({ children }: { children: React.ReactNode }) {
  return <Text variant="heading">{children}</Text>;
}

const styles = StyleSheet.create({
  safeAreaTop: {
    paddingTop: Platform.OS === 'ios' ? 44 : 0,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 56,
    flex: 1,
    gap: 12,
  },
});
