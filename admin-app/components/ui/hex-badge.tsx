import { StyleSheet, Text, View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';

import { Fonts, FontSizes } from '@/constants/theme';

interface HexBadgeProps {
  /** Short value drawn inside the hex — a count, not a sentence. */
  label: string;
  /** Fill colour; the label is always white on it. */
  color: string;
  width?: number;
  height?: number;
}

/**
 * A pointy-top hexagon with a value centred on it, used for subject credits.
 *
 * Drawn as an SVG polygon rather than a clipped View: React Native can only
 * round corners, so a hexagon has to be a real path.
 */
export function HexBadge({ label, color, width = 30, height = 34 }: HexBadgeProps) {
  const points = [
    `${width / 2},0`,
    `${width},${height / 4}`,
    `${width},${(height * 3) / 4}`,
    `${width / 2},${height}`,
    `0,${(height * 3) / 4}`,
    `0,${height / 4}`,
  ].join(' ');

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height}>
        <Polygon points={points} fill={color} />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]} pointerEvents="none">
        <Text style={styles.label}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: '#ffffff',
    fontSize: FontSizes.caption,
    fontFamily: Fonts.bold,
  },
});
