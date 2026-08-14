import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Fonts, FontSizes, MIN_TOUCH_TARGET, Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { Standard } from '@/lib/types';
import { Icon } from './icon';
import { PressableScale } from './pressable-scale';

interface ClassPickerProps {
  standards: Standard[];
  value: string | null;
  onChange: (value: string | null) => void;
  disabled?: boolean;
}

/**
 * Compact class selector for the plum header band. The pill is deliberately
 * translucent so it reads as an overlay on the branded surface; the options
 * sheet reuses the `Select` bottom-sheet anatomy.
 */
export function ClassPicker({ standards, value, onChange, disabled = false }: ClassPickerProps) {
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();

  const headerChip = useThemeColor({}, 'headerChip');
  const headerChipBorder = useThemeColor({}, 'headerChipBorder');
  const onTint = useThemeColor({}, 'onTint');
  const tint = useThemeColor({}, 'tint');
  const background = useThemeColor({}, 'background');
  const border = useThemeColor({}, 'border');
  const text = useThemeColor({}, 'text');

  const selected = standards.find((standard) => standard.id === value) ?? null;

  function close() {
    setOpen(false);
  }

  function pick(next: string | null) {
    onChange(next);
    setOpen(false);
  }

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel="Select class"
        accessibilityValue={{ text: selected?.name ?? 'All classes' }}
        accessibilityState={{ disabled, expanded: open }}
        style={[
          styles.pill,
          {
            backgroundColor: headerChip,
            borderColor: headerChipBorder,
            opacity: disabled ? 0.5 : 1,
          },
        ]}>
        <Icon name="school" size={16} color={onTint} strokeWidth={2} />
        <Text style={[styles.pillLabel, { color: onTint }]} numberOfLines={1}>
          {selected?.name ?? 'All classes'}
        </Text>
        <Icon name="chevron-down" size={16} color={onTint} strokeWidth={2} />
      </Pressable>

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
            <Text style={[styles.sheetTitle, { color: text }]}>Select class</Text>
            <ScrollView style={styles.options} keyboardShouldPersistTaps="handled">
              <PressableScale
                onPress={() => pick(null)}
                scaleTo={0.98}
                accessibilityRole="button"
                accessibilityState={{ selected: value === null }}
                style={styles.option}>
                <Text
                  style={[
                    styles.optionLabel,
                    value === null ? styles.optionLabelSelected : null,
                    { color: value === null ? tint : text },
                  ]}>
                  All classes
                </Text>
                {value === null ? <Icon name="check" size={18} color={tint} /> : null}
              </PressableScale>

              {standards.map((standard) => {
                const isSelected = standard.id === value;
                return (
                  <PressableScale
                    key={standard.id}
                    onPress={() => pick(standard.id)}
                    scaleTo={0.98}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    style={styles.option}>
                    <Text
                      style={[
                        styles.optionLabel,
                        isSelected ? styles.optionLabelSelected : null,
                        { color: isSelected ? tint : text },
                      ]}>
                      {standard.name}
                    </Text>
                    {isSelected ? <Icon name="check" size={18} color={tint} /> : null}
                  </PressableScale>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  pill: {
    height: MIN_TOUCH_TARGET,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    maxWidth: 240,
    overflow: 'hidden',
  },
  pillLabel: {
    fontFamily: Fonts.semibold,
    fontSize: FontSizes.small,
    flexShrink: 1,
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
    fontSize: FontSizes.subtitle,
    fontFamily: Fonts.semibold,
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
    fontFamily: Fonts.regular,
  },
  optionLabelSelected: {
    fontFamily: Fonts.semibold,
  },
});
