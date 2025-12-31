import React, { useState } from 'react';
import {
  View,
  Image,
  ViewStyle,
  ImageStyle,
  ImageSourcePropType,
} from 'react-native';
import { tokens } from './tokens';
import { IconAvatarPlaceholder } from './IconAvatarPlaceholder';

export interface AvatarProps {
  /**
   * Image source (URL or ImageSourcePropType)
   */
  src?: string | ImageSourcePropType | null;
  /**
   * Size of the avatar
   */
  size?: keyof typeof tokens.avatar;
  /**
   * Additional style
   */
  style?: ViewStyle;
}

/**
 * Avatar component - displays user profile image or initials
 * Based on Uber Base Web design system
 */
export function Avatar({ src, size = 'medium', style }: AvatarProps) {
  const [imageError, setImageError] = useState(false);

  const avatarSize = tokens.avatar[size];
  const borderRadius = tokens.avatar[size] / 2;

  const showImage = src && !imageError;

  const containerStyle: ViewStyle = {
    width: avatarSize,
    height: avatarSize,
    borderRadius: tokens.borderRadius.medium,
    backgroundColor: 'transparent',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  };

  const imageStyle: ImageStyle = {
    width: avatarSize,
    height: avatarSize,
    borderRadius,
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
      ) : (
        <IconAvatarPlaceholder size={size} />
      )}
    </View>
  );
}
