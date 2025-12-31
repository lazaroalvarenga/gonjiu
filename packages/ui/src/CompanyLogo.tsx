import React, { useMemo } from 'react';
import { Avatar, AvatarProps } from './Avatar';
import gonjiuLogo from '../assets/gonjiu-logo.png';

export interface CompanyLogoProps extends Omit<AvatarProps, 'src'> {
  /**
   * Company logo URL (if available)
   */
  src?: string | null;
}

/**
 * CompanyLogo component - displays company logo or placeholder
 * Uses Avatar component with company-specific placeholder
 *
 * If icon is provided, it will be used as placeholder.
 * Otherwise, company initials will be displayed.
 */
export function CompanyLogo({
  src = gonjiuLogo.toString(),
  size = 'medium',
  ...avatarProps
}: CompanyLogoProps) {
  const imageSource = useMemo(() => {
    return !!src ? { uri: src } : gonjiuLogo;
  }, [src]);
  return <Avatar {...avatarProps} src={imageSource} size={size} />;
}
