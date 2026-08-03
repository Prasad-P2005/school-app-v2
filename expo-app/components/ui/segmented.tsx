import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Fonts, FontSizes, Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { PressableScale } from './pressable-scale';

export interface SegmentedOption<T extends string> {
  label: string;
  value: T;
}

interface SegmentedProps<T extends string> {
  /** Persistent field label rendered above the row. */
  label?: string;
  options: SegmentedOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  /** Inline validation error rendered below the row (in the danger color). */
  error?: string | null;
  style?: StyleProp<ViewStyle>;
}

/**
 * A single-choice row of pills (Boy / Girl, Yes / No …) for short option sets
 * that deserve to stay visible instead of hiding behind a `Select`. Carries the
 * same label and error treatment as the other field primitives.
 */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  error,
  style,
}: SegmentedProps<T>) {
  const labelColor = useThemeColor({}, 'label');
  const fieldBorder = useThemeColor({}, 'fieldBorder');
  const text = useThemeColor({}, 'text');
  const tint = useThemeColor({}, 'tint');
  const onTint = useThemeColor({}, 'onTint');
  const danger = useThemeColor({}, 'danger');

  return (
    <View style={style}>
      {label ? (
        <ThemedText type="small" style={[styles.label, { color: labelColor }]}>
          {label}
        </ThemedText>
      ) : null}

      <View style={styles.row} accessibilityRole="radiogroup">
        {options.map((opt) => {
          const selected = opt.value === value;
          return (
            <PressableScale
              key={opt.value}
              onPress={() => onChange(opt.value)}
              scaleTo={0.96}
              hitSlop={8}
              accessibilityRole="radio"
              accessibilityLabel={opt.label}
              accessibilityState={{ selected }}
              style={[
                styles.chip,
                {
                  backgroundColor: selected ? tint : 'transparent',
                  borderColor: selected ? tint : fieldBorder,
                },
              ]}>
              <ThemedText
                style={[
                  styles.chipLabel,
                  selected ? styles.chipLabelSelected : null,
                  { color: selected ? onTint : text },
                ]}>
                {opt.label}
              </ThemedText>
            </PressableScale>
          );
        })}
      </View>

      {error ? (
        <ThemedText type="small" style={[styles.error, { color: danger }]}>
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: Fonts.bold,
    marginBottom: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    height: 34,
    // Keeps the pill from collapsing when the label wraps or the row shrinks.
    minHeight: 34,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    // Android does not clip on borderRadius alone.
    overflow: 'hidden',
  },
  chipLabel: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.medium,
  },
  chipLabelSelected: {
    fontFamily: Fonts.semibold,
  },
  error: {
    marginTop: Spacing.xs,
  },
});
