import { useEffect } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { useThemeColor } from '@/hooks/use-theme-color';

interface ProgressBarProps {
  /** 0..1 */
  progress: number;
  color?: string;
  trackColor?: string;
  height?: number;
  style?: StyleProp<ViewStyle>;
}

/** Thin rounded progress bar that animates when its value changes. */
export function ProgressBar({ progress, color, trackColor, height = 8, style }: ProgressBarProps) {
  const tint = useThemeColor({}, 'tint');
  const surface = useThemeColor({}, 'surface');
  const pct = Math.max(0, Math.min(1, progress));

  const width = useSharedValue(pct);
  useEffect(() => {
    width.value = withTiming(pct, { duration: 400 });
  }, [pct, width]);

  const animatedStyle = useAnimatedStyle(() => ({ width: `${width.value * 100}%` }));

  return (
    <View
      style={[
        styles.track,
        { backgroundColor: trackColor ?? surface, height, borderRadius: height / 2 },
        style,
      ]}>
      <Animated.View
        style={[
          styles.fill,
          { backgroundColor: color ?? tint, borderRadius: height / 2 },
          animatedStyle,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
