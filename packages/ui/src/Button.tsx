import React, { useState } from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  PressableProps,
  ActivityIndicator,
  ViewStyle,
} from 'react-native';

// Design tokens (Base Web style)
// Reference: https://base.uber.com/6d2425e9f/p/756216-button
const TOKENS = {
  // Content colors
  contentPrimary: '#000000',
  contentSecondary: '#6B7280',
  contentInversePrimary: '#FFFFFF',
  contentInverseSecondary: '#9CA3AF',
  contentStateDisabled: '#9CA3AF',

  // Background colors
  backgroundPrimary: '#000000',
  backgroundSecondary: '#F3F4F6',
  backgroundTertiary: '#FFFFFF',
  backgroundInversePrimary: '#000000',
  backgroundStateDisabled: '#E5E7EB',

  // Border colors
  borderAccent: '#6366F1',
  borderOpaque: '#E5E7EB',
  borderTransparent: 'transparent',
} as const;

export type ButtonKind = 'primary' | 'secondary' | 'tertiary';
export type ButtonSize = 'mini' | 'compact' | 'default' | 'large';

interface ButtonProps extends Omit<PressableProps, 'style'> {
  title: string;
  /**
   * Button kind/variant
   * - primary: Main action button (filled, dark background)
   * - secondary: Secondary action button (outlined or light background)
   * - tertiary: Minimal action button (text only)
   */
  kind?: ButtonKind;
  /**
   * Button size
   * - mini: 24px height
   * - compact: 32px height
   * - default: 40px height
   * - large: 48px height
   */
  size?: ButtonSize;
  /**
   * Button shape/style
   * - contained: Filled background (default for primary)
   * - outlined: Border with transparent background (default for secondary)
   * - text: No background, no border (default for tertiary)
   */
  shape?: 'contained' | 'outlined' | 'text';
  fullWidth?: boolean;
  icon?: React.ReactNode;
  loading?: boolean;
  style?: ViewStyle | ViewStyle[];
}

export function Button({
  title,
  kind = 'primary',
  size = 'default',
  shape,
  fullWidth = false,
  style,
  disabled,
  icon,
  loading = false,
  ...props
}: ButtonProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const isDisabled = disabled || loading;

  // Determine shape based on kind if not explicitly provided
  const buttonShape = shape || getDefaultShape(kind);

  // Calculate icon/spinner size based on button size
  const iconSize = getIconSize(size);

  return (
    <Pressable
      style={({ pressed }) => {
        const baseStyle: ViewStyle[] = [
          styles.button,
          styles[`button_${size}`],
        ];

        if (fullWidth) {
          baseStyle.push(styles.fullWidth);
        }

        // Apply variant styles based on kind and shape
        if (isDisabled) {
          baseStyle.push(styles.disabled as ViewStyle);
        } else {
          // Enabled states
          const variantKey = `${kind}_${buttonShape}` as keyof typeof styles;
          const variantStyle = styles[variantKey];
          if (variantStyle && 'backgroundColor' in variantStyle) {
            baseStyle.push(variantStyle as ViewStyle);
          }

          // Hover state (web only)
          if (isHovered && !pressed) {
            const hoverKey =
              `${kind}_${buttonShape}_hovered` as keyof typeof styles;
            const hoverStyle = styles[hoverKey];
            if (hoverStyle && 'backgroundColor' in hoverStyle) {
              baseStyle.push(hoverStyle as ViewStyle);
            }
          }

          // Pressed state
          if (pressed) {
            const pressedKey =
              `${kind}_${buttonShape}_pressed` as keyof typeof styles;
            const pressedStyle = styles[pressedKey];
            if (pressedStyle && 'backgroundColor' in pressedStyle) {
              baseStyle.push(pressedStyle as ViewStyle);
            }
          }

          // Focus state
          if (isFocused) {
            const focusKey =
              `${kind}_${buttonShape}_focused` as keyof typeof styles;
            const focusStyle = styles[focusKey];
            if (focusStyle && 'borderWidth' in focusStyle) {
              baseStyle.push(focusStyle as ViewStyle);
            }
          }
        }

        if (Array.isArray(style)) {
          baseStyle.push(...style);
        } else if (style) {
          baseStyle.push(style);
        }

        return baseStyle;
      }}
      disabled={isDisabled}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      onHoverIn={() => setIsHovered(true)}
      onHoverOut={() => setIsHovered(false)}
      {...props}
    >
      {loading ? (
        <>
          <ActivityIndicator
            size={iconSize}
            color={getTextColor(kind, buttonShape, isDisabled)}
          />
          <Text
            style={[
              styles.text,
              styles[`text_${size}`],
              getTextStyle(kind, buttonShape, isDisabled),
            ]}
          >
            {title}
          </Text>
        </>
      ) : (
        <>
          {icon}
          <Text
            style={[
              styles.text,
              styles[`text_${size}`],
              getTextStyle(kind, buttonShape, isDisabled),
            ]}
          >
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
}

// Helper functions
function getDefaultShape(kind: ButtonKind): 'contained' | 'outlined' | 'text' {
  switch (kind) {
    case 'primary':
      return 'contained';
    case 'secondary':
      return 'outlined';
    case 'tertiary':
      return 'text';
    default:
      return 'contained';
  }
}

function getIconSize(size: ButtonSize): number {
  switch (size) {
    case 'mini':
      return 14;
    case 'compact':
      return 16;
    case 'default':
      return 18;
    case 'large':
      return 20;
    default:
      return 18;
  }
}

function getTextColor(
  kind: ButtonKind,
  shape: 'contained' | 'outlined' | 'text',
  isDisabled: boolean
): string {
  if (isDisabled) {
    return TOKENS.contentStateDisabled;
  }

  if (kind === 'primary' && shape === 'contained') {
    return TOKENS.contentInversePrimary;
  }

  return TOKENS.contentPrimary;
}

function getTextStyle(
  kind: ButtonKind,
  shape: 'contained' | 'outlined' | 'text',
  isDisabled: boolean
) {
  if (isDisabled) {
    return styles.textDisabled;
  }

  if (kind === 'primary' && shape === 'contained') {
    return styles.textInverse;
  }

  return styles.textPrimary;
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
    borderWidth: 1,
    borderStyle: 'solid',
  },
  // Sizes
  button_mini: {
    height: 24,
    paddingHorizontal: 12,
  },
  button_compact: {
    height: 32,
    paddingHorizontal: 16,
  },
  button_default: {
    height: 40,
    paddingHorizontal: 20,
  },
  button_large: {
    height: 48,
    paddingHorizontal: 24,
  },
  fullWidth: {
    width: '100%',
  },

  // PRIMARY - CONTAINED (default for primary)
  primary_contained: {
    backgroundColor: TOKENS.backgroundPrimary,
    borderColor: TOKENS.borderTransparent,
  },
  primary_contained_hovered: {
    backgroundColor: '#1A1A1A', // backgroundPrimary + 10% white overlay
  },
  primary_contained_pressed: {
    backgroundColor: '#333333', // backgroundPrimary + 20% white overlay
  },
  primary_contained_focused: {
    borderWidth: 3,
    borderColor: TOKENS.borderAccent,
  },

  // PRIMARY - OUTLINED
  primary_outlined: {
    backgroundColor: TOKENS.backgroundTertiary,
    borderColor: TOKENS.backgroundPrimary,
  },
  primary_outlined_hovered: {
    backgroundColor: TOKENS.backgroundSecondary,
  },
  primary_outlined_pressed: {
    backgroundColor: '#E5E7EB',
  },
  primary_outlined_focused: {
    borderWidth: 3,
    borderColor: TOKENS.borderAccent,
  },

  // PRIMARY - TEXT
  primary_text: {
    backgroundColor: TOKENS.borderTransparent,
    borderColor: TOKENS.borderTransparent,
  },
  primary_text_hovered: {
    backgroundColor: TOKENS.backgroundSecondary,
  },
  primary_text_pressed: {
    backgroundColor: '#E5E7EB',
  },
  primary_text_focused: {
    borderWidth: 3,
    borderColor: TOKENS.borderAccent,
  },

  // SECONDARY - CONTAINED
  secondary_contained: {
    backgroundColor: TOKENS.backgroundSecondary,
    borderColor: TOKENS.borderTransparent,
  },
  secondary_contained_hovered: {
    backgroundColor: '#E5E7EB',
  },
  secondary_contained_pressed: {
    backgroundColor: '#D1D5DB',
  },
  secondary_contained_focused: {
    borderWidth: 3,
    borderColor: TOKENS.borderAccent,
  },

  // SECONDARY - OUTLINED (default for secondary)
  secondary_outlined: {
    backgroundColor: TOKENS.backgroundTertiary,
    borderColor: TOKENS.borderOpaque,
  },
  secondary_outlined_hovered: {
    backgroundColor: TOKENS.backgroundSecondary,
  },
  secondary_outlined_pressed: {
    backgroundColor: '#E5E7EB',
  },
  secondary_outlined_focused: {
    borderWidth: 3,
    borderColor: TOKENS.borderAccent,
  },

  // SECONDARY - TEXT
  secondary_text: {
    backgroundColor: TOKENS.borderTransparent,
    borderColor: TOKENS.borderTransparent,
  },
  secondary_text_hovered: {
    backgroundColor: TOKENS.backgroundSecondary,
  },
  secondary_text_pressed: {
    backgroundColor: '#E5E7EB',
  },
  secondary_text_focused: {
    borderWidth: 3,
    borderColor: TOKENS.borderAccent,
  },

  // TERTIARY - CONTAINED
  tertiary_contained: {
    backgroundColor: TOKENS.backgroundTertiary,
    borderColor: TOKENS.borderTransparent,
  },
  tertiary_contained_hovered: {
    backgroundColor: TOKENS.backgroundSecondary,
  },
  tertiary_contained_pressed: {
    backgroundColor: '#E5E7EB',
  },
  tertiary_contained_focused: {
    borderWidth: 3,
    borderColor: TOKENS.borderAccent,
  },

  // TERTIARY - OUTLINED
  tertiary_outlined: {
    backgroundColor: TOKENS.backgroundTertiary,
    borderColor: TOKENS.borderOpaque,
  },
  tertiary_outlined_hovered: {
    backgroundColor: TOKENS.backgroundSecondary,
  },
  tertiary_outlined_pressed: {
    backgroundColor: '#E5E7EB',
  },
  tertiary_outlined_focused: {
    borderWidth: 3,
    borderColor: TOKENS.borderAccent,
  },

  // TERTIARY - TEXT (default for tertiary)
  tertiary_text: {
    backgroundColor: TOKENS.borderTransparent,
    borderColor: TOKENS.borderTransparent,
  },
  tertiary_text_hovered: {
    backgroundColor: TOKENS.backgroundSecondary,
  },
  tertiary_text_pressed: {
    backgroundColor: '#E5E7EB',
  },
  tertiary_text_focused: {
    borderWidth: 3,
    borderColor: TOKENS.borderAccent,
  },

  // DISABLED STATE
  disabled: {
    backgroundColor: TOKENS.backgroundStateDisabled,
    borderColor: TOKENS.borderTransparent,
  },

  // Text styles
  text: {
    fontWeight: '500',
  },
  text_mini: {
    fontSize: 12,
    lineHeight: 16,
  },
  text_compact: {
    fontSize: 14,
    lineHeight: 18,
  },
  text_default: {
    fontSize: 14,
    lineHeight: 20,
  },
  text_large: {
    fontSize: 16,
    lineHeight: 24,
  },
  textPrimary: {
    color: TOKENS.contentPrimary,
  },
  textInverse: {
    color: TOKENS.contentInversePrimary,
  },
  textDisabled: {
    color: TOKENS.contentStateDisabled,
  },
} as const);

// Backward compatibility: map old 'variant' prop to 'kind'
export function ButtonWithVariant(
  props: Omit<ButtonProps, 'kind'> & { variant?: 'primary' | 'secondary' }
) {
  const { variant, ...rest } = props;
  return <Button {...rest} kind={variant || 'primary'} />;
}
