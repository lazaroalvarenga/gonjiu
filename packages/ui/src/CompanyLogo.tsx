import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Avatar, AvatarProps } from './Avatar';

export interface CompanyLogoProps extends Omit<
  AvatarProps,
  'placeholder' | 'name'
> {
  /**
   * Company name for generating initials placeholder
   */
  companyName?: string;
  /**
   * Custom icon component (optional, will use initials if not provided)
   * Example: <Ionicons name="business" size={24} color="#6B7280" />
   */
  icon?: React.ReactNode;
}

/**
 * CompanyLogo component - displays company logo or placeholder
 * Uses Avatar component with company-specific placeholder
 *
 * If icon is provided, it will be used as placeholder.
 * Otherwise, company initials will be displayed.
 */
export function CompanyLogo({
  companyName = '',
  icon,
  size = 'medium',
  backgroundColor = '#F3F4F6',
  textColor = '#6B7280',
  ...avatarProps
}: CompanyLogoProps) {
  const getCompanyInitials = (name: string): string => {
    if (!name) return '';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 0) return '';
    if (parts.length === 1) {
      // Take first 2 letters if single word
      return parts[0].substring(0, 2).toUpperCase();
    }
    // Take first letter of first and last word
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const SIZE_MAP = {
    small: 32,
    medium: 48,
    large: 64,
    xlarge: 96,
  };

  const avatarSize = SIZE_MAP[size];
  const fontSize = avatarSize * 0.4;

  const placeholder = (
    <View style={styles.placeholderContent}>
      {icon ? (
        icon
      ) : (
        <Text style={[styles.initialsText, { fontSize, color: textColor }]}>
          {getCompanyInitials(companyName) || '🏢'}
        </Text>
      )}
    </View>
  );

  return (
    <Avatar
      {...avatarProps}
      name={companyName}
      size={size}
      backgroundColor={backgroundColor}
      textColor={textColor}
      placeholder={placeholder}
    />
  );
}

const styles = StyleSheet.create({
  placeholderContent: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  initialsText: {
    fontWeight: '600',
    textAlign: 'center',
  },
});
