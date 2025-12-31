import {
  TouchableOpacity as RNTouchableOpacity,
  TouchableOpacityProps as RNTouchableOpacityProps,
  ViewStyle,
} from 'react-native';

export interface TouchableProps extends RNTouchableOpacityProps {
  style?: ViewStyle;
}

export function Touchable({ style, ...props }: TouchableProps) {
  return <RNTouchableOpacity style={[style]} {...props} />;
}
