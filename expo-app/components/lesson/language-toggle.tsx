import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { Fonts, FontSizes, MIN_TOUCH_TARGET, Radius, Spacing, type Accent } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { LessonLanguage } from '@/lib/lesson-language';
import { stopSpeaking } from '@/lib/speak';

const OPTIONS: { value: LessonLanguage; label: string }[] = [
  { value: 'en', label: 'EN' },
  { value: 'mr', label: 'मराठी' },
];

interface LanguageToggleProps {
  language: LessonLanguage;
  /** The step's accent — what the selected pill fills with. */
  accent: Accent;
  onChange: (next: LessonLanguage) => void;
}

/**
 * EN / मराठी switch for a lesson step.
 *
 * A half-spoken sentence in the old language talking over the new one would be
 * worse than silence, so a press stops speech before the new language is
 * reported — the same ordering `SpeakButton` uses when its own text changes.
 */
export function LanguageToggle({ language, accent, onChange }: LanguageToggleProps) {
  const surface = useThemeColor({}, 'surface');
  const muted = useThemeColor({}, 'muted');

  function handleSelect(next: LessonLanguage) {
    stopSpeaking();
    onChange(next);
  }

  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {OPTIONS.map((option) => {
        const selected = option.value === language;
        return (
          <PressableScale
            key={option.value}
            onPress={() => handleSelect(option.value)}
            scaleTo={0.96}
            hitSlop={8}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            style={[styles.pill, { backgroundColor: selected ? accent.solid : surface }]}>
            <Text style={[styles.label, { color: selected ? accent.onSolid : muted }]}>{option.label}</Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.sm },
  pill: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
  },
  label: { fontSize: FontSizes.body, fontFamily: Fonts.semibold },
});
