import * as React from 'react';
import Svg, { Path, SvgProps } from 'react-native-svg';
import { tokens } from './tokens';

export interface IconAvatarPlaceholderProps extends SvgProps {
  size?: keyof typeof tokens.avatar;
  color?: string;
}

export function IconAvatarPlaceholder({
  size = 'medium',
  color = '#6A6C6A',
  ...props
}: IconAvatarPlaceholderProps) {
  const avatarSize = tokens.avatar[size];
  return (
    <Svg
      width={avatarSize}
      height={avatarSize}
      viewBox="0 0 48 48"
      fill="none"
      {...props}
    >
      <Path
        d="M0 24C0 10.745 10.745 0 24 0s24 10.745 24 24-10.745 24-24 24S0 37.255 0 24z"
        fill="#EDEFEB"
      />
      <Path
        d="M24.16 22.87c-.1-.01-.22-.01-.33 0a4.42 4.42 0 01-4.27-4.43c0-2.45 1.98-4.44 4.44-4.44a4.435 4.435 0 01.16 8.87zM19.16 26.56c-2.42 1.62-2.42 4.26 0 5.87 2.75 1.84 7.26 1.84 10.01 0 2.42-1.62 2.42-4.26 0-5.87-2.74-1.83-7.25-1.83-10.01 0z"
        stroke="#6A6C6A"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
