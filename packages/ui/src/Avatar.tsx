import React, { useState } from 'react';
import {
  View,
  Image,
  Text,
  StyleSheet,
  ViewStyle,
  ImageStyle,
  TextStyle,
} from 'react-native';

export interface AvatarProps {
  /**
   * Image source (URL or require)
   */
  src?: string | number;
  /**
   * Name for generating initials placeholder
   */
  name?: string;
  /**
   * Size of the avatar
   */
  size?: 'small' | 'medium' | 'large' | 'xlarge';
  /**
   * Custom size in pixels (overrides size prop)
   */
  customSize?: number;
  /**
   * Shape of the avatar
   */
  shape?: 'circle' | 'square';
  /**
   * Background color for placeholder (when no image)
   */
  backgroundColor?: string;
  /**
   * Text color for initials
   */
  textColor?: string;
  /**
   * Custom placeholder component (overrides default initials)
   */
  placeholder?: React.ReactNode;
  /**
   * Additional style
   */
  style?: ViewStyle;
}

const SIZE_MAP = {
  small: 32,
  medium: 48,
  large: 64,
  xlarge: 96,
};

/**
 * Avatar component - displays user profile image or initials
 * Based on Uber Base Web design system
 */
export function Avatar({
  src,
  name = '',
  size = 'medium',
  customSize,
  shape = 'circle',
  backgroundColor = '#E5E7EB',
  textColor = '#6B7280',
  placeholder,
  style,
}: AvatarProps) {
  const [imageError, setImageError] = useState(false);

  const avatarSize = customSize || SIZE_MAP[size];
  const borderRadius = shape === 'circle' ? avatarSize / 2 : 8;

  const getInitials = (fullName: string): string => {
    if (!fullName) return '';
    const parts = fullName.trim().split(/\s+/);
    if (parts.length === 0) return '';
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const showImage = src && !imageError;
  const initials = getInitials(name);

  const containerStyle: ViewStyle = {
    width: avatarSize,
    height: avatarSize,
    borderRadius,
    backgroundColor: showImage ? 'transparent' : backgroundColor,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  };

  const imageStyle: ImageStyle = {
    width: avatarSize,
    height: avatarSize,
    borderRadius,
  };

  const textStyle: TextStyle = {
    fontSize: avatarSize * 0.4,
    fontWeight: '600',
    color: textColor,
  };

  return (
    <View style={[containerStyle, style]}>
      {showImage && !imageError ? (
        <Image
          source={typeof src === 'string' ? { uri: src } : src}
          style={imageStyle}
          onError={() => {
            setImageError(true);
          }}
          resizeMode="cover"
        />
      ) : null}
      {(!showImage || imageError) && (
        <View style={styles.placeholderContainer}>
          {placeholder ? (
            placeholder
          ) : (
            <Text style={textStyle}>{initials || '?'}</Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  placeholderContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
