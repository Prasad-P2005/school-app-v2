import { StyleSheet, Text, View } from 'react-native';

import { Fonts, FontSizes, Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { LessonStepKind } from '@/lib/types';

/** Spec §5.5. Derived from the kind so no column has to store it. */
const MODES: Record<LessonStepKind, { glyph: string; label: string }> = {
  intro: { glyph: '👂', label: 'Listen' },
  tap: { glyph: '👆', label: 'Touch' },
  sum: { glyph: '🧠', label: 'Understand' },
  quiz: { glyph: '🎮', label: 'Practice' },
};

/** A step carrying a picture is also a "See" step. */
const SEE = { glyph: '👁️', label: 'See' };

interface ModeChipProps {
  kind: LessonStepKind;
  /** True when the step draws a picture as well as words. */
  hasPicture: boolean;
}

export function ModeChip({ kind, hasPicture }: ModeChipProps) {
  const surface = useThemeColor({}, 'surface');
  const muted = useThemeColor({}, 'muted');
  const modes = hasPicture ? [MODES[kind], SEE] : [MODES[kind]];

  return (
    // Decoration. The prompt below already says what to do, and a screen reader
    // announcing "Touch, See" before every step would be noise.
    <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {modes.map((mode) => (
        <View key={mode.label} style={[styles.chip, { backgroundColor: surface }]}>
          <Text style={styles.glyph}>{mode.glyph}</Text>
          <Text style={[styles.label, { color: muted }]}>{mode.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.pill,
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
  },
  // No fontFamily: Poppins has no emoji coverage.
  glyph: { fontSize: 13, lineHeight: 18 },
  label: { fontSize: FontSizes.caption, fontFamily: Fonts.medium },
});
