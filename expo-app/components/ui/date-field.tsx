import { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';

import { ThemedText } from '@/components/themed-text';
import { Fonts, FontSizes, Radius, Sizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Button } from './button';
import { Icon } from './icon';

interface DateFieldProps {
  /** Persistent field label rendered above the control. */
  label?: string;
  /** Shown in the placeholder color while no date is chosen. */
  placeholder?: string;
  /** 'YYYY-MM-DD' or '' */
  value: string;
  onChange: (value: string) => void;
  /** Inline validation error rendered below the control (in the danger color). */
  error?: string | null;
  /** Latest selectable date. Defaults to today. */
  maximumDate?: Date;
  minimumDate?: Date;
  style?: StyleProp<ViewStyle>;
}

/** Format a Date as a local 'YYYY-MM-DD' string (no timezone shift). */
function toYMD(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Parse a 'YYYY-MM-DD' string to a local Date, or null if empty/invalid. */
function parseYMD(value?: string | null): Date | null {
  if (!value) return null;
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

/** Date the picker opens on when the field is still empty. */
const FALLBACK_DATE = new Date(2010, 0, 1);

/**
 * Date field with the same anatomy as `Input`, backed by the platform date
 * picker. Reads as a human date ("12 Mar 2011") but always emits an ISO
 * 'YYYY-MM-DD' string through `onChange`.
 */
export function DateField({
  label,
  placeholder = 'Select date',
  value,
  onChange,
  error,
  maximumDate,
  minimumDate,
  style,
}: DateFieldProps) {
  const field = useThemeColor({}, 'field');
  const fieldBorder = useThemeColor({}, 'fieldBorder');
  const placeholderColor = useThemeColor({}, 'placeholder');
  const labelColor = useThemeColor({}, 'label');
  const text = useThemeColor({}, 'text');
  const danger = useThemeColor({}, 'danger');
  const tint = useThemeColor({}, 'tint');

  const [showPicker, setShowPicker] = useState(false);

  const today = useMemo(() => new Date(), []);
  const parsed = parseYMD(value);
  const display = parsed
    ? parsed.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    : null;
  const borderColor = error ? danger : showPicker ? tint : fieldBorder;

  function handleChange(event: DateTimePickerEvent, date?: Date) {
    // On Android the picker is a modal dialog that dismisses itself; on iOS the
    // inline spinner stays open until the user taps Done.
    if (Platform.OS === 'android') {
      setShowPicker(false);
      if (event.type === 'set' && date) onChange(toYMD(date));
    } else if (date) {
      onChange(toYMD(date));
    }
  }

  return (
    <View style={style}>
      {label ? (
        <ThemedText type="small" style={[styles.label, { color: labelColor }]}>
          {label}
        </ThemedText>
      ) : null}

      <Pressable
        onPress={() => setShowPicker(true)}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: display ?? placeholder }}
        accessibilityState={{ expanded: showPicker }}
        style={[
          styles.control,
          {
            backgroundColor: field,
            borderColor,
            borderWidth: showPicker ? Sizes.fieldBorderFocus : Sizes.fieldBorder,
          },
        ]}>
        <ThemedText
          numberOfLines={1}
          style={[styles.value, { color: display ? text : placeholderColor }]}>
          {display ?? placeholder}
        </ThemedText>
        <Icon name="calendar" size={18} color={placeholderColor} />
      </Pressable>

      {error ? (
        <ThemedText type="small" style={[styles.error, { color: danger }]}>
          {error}
        </ThemedText>
      ) : null}

      {showPicker ? (
        <View style={Platform.OS === 'ios' ? styles.iosPicker : undefined}>
          <DateTimePicker
            value={parsed ?? FALLBACK_DATE}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            maximumDate={maximumDate ?? today}
            minimumDate={minimumDate}
            onChange={handleChange}
          />
          {Platform.OS === 'ios' ? (
            <Button title="Done" variant="secondary" onPress={() => setShowPicker(false)} />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: Fonts.bold,
    marginBottom: Spacing.sm,
  },
  control: {
    height: Sizes.field,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // Android does not clip on borderRadius alone.
    overflow: 'hidden',
  },
  value: {
    flex: 1,
    marginRight: Spacing.md,
    fontSize: FontSizes.body,
    fontFamily: Fonts.regular,
  },
  error: {
    marginTop: Spacing.xs,
  },
  iosPicker: {
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
});
