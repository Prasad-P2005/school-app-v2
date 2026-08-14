import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useThemeColor } from '@/hooks/use-theme-color';

interface ProgressBarProps {
  /** 0..1 */
  progress: number;
  color?: string;
  trackColor?: string;
  height?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Thin rounded progress bar.
 *
 * Deliberately NOT animated with Reanimated: driving a percent-string width
 * from a worklet (`width: `${x}%``) crashes natively on the New Architecture
 * the moment the bar mounts — which surfaced as the app "restarting" right
 * when an upload began. Upload progress already arrives as a stream of state
 * updates, so a plain view is smooth enough and guaranteed safe.
 */
export function ProgressBar({ progress, color, trackColor, height = 8, style }: ProgressBarProps) {
  const tint = useThemeColor({}, 'tint');
  const surface = useThemeColor({}, 'surface');
  const pct = Math.max(0, Math.min(1, progress));

  return (
    <View
      style={[
        styles.track,
        { backgroundColor: trackColor ?? surface, height, borderRadius: height / 2 },
        style,
      ]}>
      <View
        style={[
          styles.fill,
          { backgroundColor: color ?? tint, borderRadius: height / 2, width: `${pct * 100}%` },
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
