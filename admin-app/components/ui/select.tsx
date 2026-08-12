import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Fonts, FontSizes, Radius, Sizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Icon } from './icon';
import { PressableScale } from './pressable-scale';

export interface SelectOption<T extends string> {
  label: string;
  value: T;
}

interface SelectProps<T extends string> {
  /** Persistent field label rendered above the control. */
  label?: string;
  /** Shown in the placeholder color while nothing is chosen. */
  placeholder?: string;
  options: SelectOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  /** Inline validation error rendered below the control (in the danger color). */
  error?: string | null;
  disabled?: boolean;
  /** Title shown on the options sheet. Defaults to `label`. */
  sheetTitle?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Dropdown field with the same anatomy as `Input` (label, 48pt bordered
 * control, inline error), opening a bottom sheet of options instead of a
 * keyboard. Generic over the option value so the callback stays typed.
 *
 * The sheet lives in its own `Modal` layer, so the `ScrollView` inside it is
 * never nested in the screen's scroller.
 */
export function Select<T extends string>({
  label,
  placeholder = 'Select',
  options,
  value,
  onChange,
  error,
  disabled = false,
  sheetTitle,
  style,
}: SelectProps<T>) {
  const field = useThemeColor({}, 'field');
  const fieldBorder = useThemeColor({}, 'fieldBorder');
  const placeholderColor = useThemeColor({}, 'placeholder');
  const labelColor = useThemeColor({}, 'label');
  const text = useThemeColor({}, 'text');
  const danger = useThemeColor({}, 'danger');
  const tint = useThemeColor({}, 'tint');
  const background = useThemeColor({}, 'background');
  const border = useThemeColor({}, 'border');
  const insets = useSafeAreaInsets();

  const [open, setOpen] = useState(false);

  const selected = options.find((opt) => opt.value === value) ?? null;
  const borderColor = error ? danger : open ? tint : fieldBorder;

  function close() {
    setOpen(false);
  }

  function pick(next: T) {
    onChange(next);
    setOpen(false);
  }

  return (
    <View style={style}>
      {label ? (
        <ThemedText type="small" style={[styles.label, { color: labelColor }]}>
          {label}
        </ThemedText>
      ) : null}

      <Pressable
        onPress={() => setOpen(true)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: selected?.label ?? placeholder }}
        accessibilityState={{ disabled, expanded: open }}
        style={[
          styles.control,
          {
            backgroundColor: field,
            borderColor,
            borderWidth: open ? Sizes.fieldBorderFocus : Sizes.fieldBorder,
            opacity: disabled ? 0.5 : 1,
          },
        ]}>
        <ThemedText
          numberOfLines={1}
          style={[styles.value, { color: selected ? text : placeholderColor }]}>
          {selected?.label ?? placeholder}
        </ThemedText>
        <Icon name="chevron-down" size={18} color={placeholderColor} />
      </Pressable>

      {error ? (
        <ThemedText type="small" style={[styles.error, { color: danger }]}>
          {error}
        </ThemedText>
      ) : null}

      <Modal
        visible={open}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={close}>
        <View style={styles.modalRoot}>
          <Pressable
            style={styles.backdrop}
            onPress={close}
            accessibilityRole="button"
            accessibilityLabel="Close"
          />
          <View
            style={[
              styles.sheet,
              { backgroundColor: background, paddingBottom: insets.bottom + Spacing.lg },
            ]}>
            <View style={[styles.handle, { backgroundColor: border }]} />
            <ThemedText type="subtitle" style={styles.sheetTitle}>
              {sheetTitle ?? label ?? placeholder}
            </ThemedText>
            <ScrollView style={styles.options} keyboardShouldPersistTaps="handled">
              {options.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <PressableScale
                    key={opt.value}
                    onPress={() => pick(opt.value)}
                    scaleTo={0.98}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    style={styles.option}>
                    <ThemedText
                      style={[
                        styles.optionLabel,
                        isSelected ? styles.optionLabelSelected : null,
                        { color: isSelected ? tint : text },
                      ]}>
                      {opt.label}
                    </ThemedText>
                    {isSelected ? <Icon name="check" size={18} color={tint} /> : null}
                  </PressableScale>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    maxHeight: '70%',
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    overflow: 'hidden',
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: Radius.pill,
    alignSelf: 'center',
    marginVertical: Spacing.md,
  },
  sheetTitle: {
    paddingHorizontal: Spacing.screen,
  },
  options: {
    flexGrow: 0,
    flexShrink: 1,
  },
  option: {
    minHeight: 52,
    paddingHorizontal: Spacing.screen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  optionLabel: {
    flex: 1,
    fontSize: FontSizes.body,
  },
  optionLabelSelected: {
    fontFamily: Fonts.semibold,
  },
});
