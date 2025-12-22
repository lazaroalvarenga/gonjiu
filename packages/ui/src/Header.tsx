import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
  Platform,
  Text,
} from 'react-native';
import { Text as TextComponent } from './Text';
import { Avatar, AvatarProps } from './Avatar';
import { CompanyLogo, CompanyLogoProps } from './CompanyLogo';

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
   * Title text (centered)
   */
  title?: string;
  /**
   * Subtitle text (below title, optional)
   */
  subtitle?: string;
  /**
   * Left side content - can be logo, back button, or custom component
   */
  left?: React.ReactNode;
  /**
   * Right side content - typically avatar or actions
   */
  right?: React.ReactNode;
  /**
   * Show back button on the left
   */
  showBackButton?: boolean;
  /**
   * Callback when back button is pressed
   */
  onBackPress?: () => void;
  /**
   * Custom back button icon component (optional)
   * If not provided, will use a simple arrow text
   */
  backButtonIcon?: React.ReactNode;
  /**
   * Show company logo on the left
   */
  showLogo?: boolean;
  /**
   * Company logo props (when showLogo is true)
   */
  logoProps?: CompanyLogoProps;
  /**
   * Show user avatar on the right
   */
  showAvatar?: boolean;
  /**
   * Avatar props (when showAvatar is true)
   */
  avatarProps?: AvatarProps;
  /**
   * Background color
   */
  backgroundColor?: string;
  /**
   * Border bottom (default: true)
   */
  borderBottom?: boolean;
  /**
   * Custom style
   */
  style?: ViewStyle;
  /**
   * Safe area edges (default: ['top'])
   */
  safeAreaEdges?: ('top' | 'bottom' | 'left' | 'right')[];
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
  title,
  subtitle,
  left,
  right,
  showBackButton = false,
  onBackPress,
  backButtonIcon,
  showLogo = false,
  logoProps,
  showAvatar = false,
  avatarProps,
  borderBottom = true,
  style,
  safeAreaEdges = ['top'],
}: HeaderProps) {
  // Determine left content
  const leftContent = (() => {
    if (left) return left;
    if (showBackButton) {
      return (
        <TouchableOpacity
          onPress={onBackPress}
          style={styles.backButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          {backButtonIcon || <Text style={styles.backButtonText}>←</Text>}
        </TouchableOpacity>
      );
    }
    if (showLogo) {
      return (
        <View style={styles.logoContainer}>
          <CompanyLogo size="small" {...logoProps} />
        </View>
      );
    }
    return <View style={styles.placeholder} />;
  })();

  // Determine right content
  const rightContent = (() => {
    if (right) return right;
    if (showAvatar) {
      return (
        <View style={styles.avatarContainer}>
          <Avatar size="small" {...avatarProps} />
        </View>
      );
    }
    return <View style={styles.placeholder} />;
  })();

  const Container = SafeAreaViewComponent || View;
  const containerProps = SafeAreaViewComponent
    ? { edges: safeAreaEdges }
    : {
        style: [safeAreaEdges.includes('top') && styles.safeAreaTop],
      };

  return (
    <Container {...containerProps}>
      <View
        style={[
          styles.container,
          !borderBottom && styles.noBorderBottom,
          style,
        ]}
      >
        {/* Left */}
        <View style={styles.left}>{leftContent}</View>

        {/* Center */}
        <View style={styles.center}>
          {title && (
            <TextComponent
              variant="heading"
              style={styles.title}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {title}
            </TextComponent>
          )}
          {subtitle && (
            <TextComponent
              style={styles.subtitle}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {subtitle}
            </TextComponent>
          )}
        </View>

        {/* Right */}
        <View style={styles.right}>{rightContent}</View>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  safeAreaTop: {
    paddingTop: Platform.OS === 'ios' ? 44 : 0,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 56,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  noBorderBottom: {
    borderBottomWidth: 0,
  },
  left: {
    width: 48,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  right: {
    width: 48,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '500',
    color: '#111827',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 2,
  },
  backButton: {
    padding: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 24,
    color: '#000000',
    fontWeight: '400',
  },
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  avatarContainer: {
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  placeholder: {
    width: 48,
  },
});
