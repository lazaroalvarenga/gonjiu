import * as React from 'react';
import { Svg, Path, SvgProps } from 'react-native-svg';
import { tokens } from './tokens';

interface IconBackProps extends SvgProps {
  color?: string;
  size?: number;
}

export function IconBack(props: IconBackProps) {
  const { color = tokens.colors.text, size = 20, ...rest } = props;
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none" {...rest}>
      <Path
        d="M7.975 4.942L2.917 10l5.058 5.058M17.083 10H3.058"
        stroke={color}
        strokeWidth={1.5}
        strokeMiterlimit={10}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
