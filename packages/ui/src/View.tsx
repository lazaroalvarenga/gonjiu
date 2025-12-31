import {
  View as RNView,
  ViewProps as RNViewProps,
  ViewStyle,
} from 'react-native';

export interface ViewProps extends RNViewProps {
  style?: ViewStyle;
}

export function View({ style, ...props }: ViewProps) {
  return <RNView style={[style]} {...props} />;
}
