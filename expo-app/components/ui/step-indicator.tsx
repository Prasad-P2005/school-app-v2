import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Radius, Sizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

interface StepIndicatorProps {
  /** Total number of steps. */
  count: number;
  /** Zero-based index of the current step. */
  current: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Row of pills tracking progress through a multi-step flow. Completed and
 * current steps are tinted; the rest sit in the muted `stepInactive` role.
 * The row reports itself as a single progressbar so screen readers announce
 * "Step 2 of 4" instead of a run of anonymous views.
 */
export function StepIndicator({ count, current, style }: StepIndicatorProps) {
  const tint = useThemeColor({}, 'tint');
  const stepInactive = useThemeColor({}, 'stepInactive');

  return (
    <View
      style={[styles.row, style]}
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${current + 1} of ${count}`}
      accessibilityValue={{ min: 1, max: count, now: current + 1 }}>
      {Array.from({ length: count }, (_, i) => (
        <View
          key={i}
          style={[styles.pill, { backgroundColor: i <= current ? tint : stepInactive }]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  pill: {
    width: Sizes.stepPill.width,
    height: Sizes.stepPill.height,
    borderRadius: Radius.pill,
    // Android does not clip on borderRadius alone.
    overflow: 'hidden',
  },
});
