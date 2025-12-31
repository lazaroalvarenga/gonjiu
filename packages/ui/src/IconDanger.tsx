import * as React from 'react';
import Svg, { Path, SvgProps } from 'react-native-svg';

export interface IconDangerProps extends SvgProps {
  size?: number;
  color?: string;
}

export function IconDanger({
  size = 20,
  color = '#A2514D',
  ...props
}: IconDangerProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none" {...props}>
      <Path
        d="M10 7.5v4.167m-.005 2.5h.008M10 17.842H4.95c-2.892 0-4.1-2.067-2.7-4.592l2.6-4.683 2.45-4.4c1.483-2.675 3.917-2.675 5.4 0l5.05 9.091c1.4 2.525.183 4.592-2.7 4.592H10v-.008z"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
