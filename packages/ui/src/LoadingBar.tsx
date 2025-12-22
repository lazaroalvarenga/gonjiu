import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';

interface LoadingBarProps {
  /**
   * Whether the loading bar should be visible
   */
  visible?: boolean;
  /**
   * Color of the loading bar (default: #000000)
   */
  color?: string;
  /**
   * Height of the loading bar (default: 2)
   */
  height?: number;
}

/**
 * LoadingBar - A thin animated progress bar at the top of the screen
 * Inspired by Uber's loading indicator
 */
export function LoadingBar({
  visible = false,
  color = '#000000',
  height = 2,
}: LoadingBarProps) {
  const progressAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Reset and start both animations
      progressAnim.setValue(0);
      opacityAnim.setValue(0);

      // Fade in (use JS driver since we're using width animation)
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 200,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      }).start();

      // Animate progress (0% to 90%) - width requires JS driver
      Animated.timing(progressAnim, {
        toValue: 0.9,
        duration: 2000,
        easing: Easing.bezier(0.4, 0.0, 0.2, 1),
        useNativeDriver: false,
      }).start();
    } else {
      // Complete animation (90% to 100%)
      Animated.parallel([
        Animated.timing(progressAnim, {
          toValue: 1,
          duration: 300,
          easing: Easing.out(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 300,
          delay: 200,
          easing: Easing.in(Easing.ease),
          useNativeDriver: false,
        }),
      ]).start(() => {
        // Reset after fade out
        progressAnim.setValue(0);
      });
    }
  }, [visible, progressAnim, opacityAnim]);

  if (!visible && (opacityAnim as any)._value === 0) {
    return null;
  }

  // Use width interpolation instead of translateX to avoid native driver conflicts
  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.container, { height }]} pointerEvents="none">
      <Animated.View
        style={[
          styles.bar,
          {
            height,
            backgroundColor: color,
            opacity: opacityAnim,
            width: progressWidth,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  bar: {
    // Width will be animated via style prop
  },
});
