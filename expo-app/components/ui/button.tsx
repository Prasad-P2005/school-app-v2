import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Fonts, FontSizes, MIN_TOUCH_TARGET, Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'light' | 'social';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  /** Optional leading icon. */
  icon?: IconName;
  /** Optional custom leading element (e.g. a brand logo); takes precedence over `icon`. */
  leading?: ReactNode;
  /** Stretch to fill the available width. */
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

const SIZES: Record<Size, { height: number; font: number; padH: number; icon: number }> = {
  sm: { height: 42, font: FontSizes.small, padH: Spacing.lg, icon: 16 },
  md: { height: 52, font: FontSizes.body, padH: Spacing.xl, icon: 18 },
  lg: { height: 56, font: FontSizes.body, padH: Spacing.xl, icon: 20 },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  icon,
  leading,
  fullWidth,
  style,
  accessibilityLabel,
  accessibilityHint,
}: ButtonProps) {
  const tint = useThemeColor({}, 'tint');
  const onTint = useThemeColor({}, 'onTint');
  const danger = useThemeColor({}, 'danger');
  const surface = useThemeColor({}, 'surface');
  const navy = useThemeColor({}, 'navy');
  const background = useThemeColor({}, 'background');
  const text = useThemeColor({}, 'text');

  const palettes: Record<Variant, { bg: string; fg: string; border?: string }> = {
    primary: { bg: tint, fg: onTint },
    secondary: { bg: surface, fg: tint },
    outline: { bg: 'transparent', fg: tint, border: tint },
    ghost: { bg: 'transparent', fg: tint },
    danger: { bg: danger, fg: '#ffffff' },
    light: { bg: '#ffffff', fg: navy },
    social: { bg: background, fg: text, border: '#dadce0' },
  };

  const p = palettes[variant];
  const s = SIZES[size];
  const isDisabled = disabled || loading;

  return (
    <PressableScale
      onPress={onPress}
      disabled={isDisabled}
      scaleTo={0.97}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!isDisabled, busy: loading }}
      style={[
        styles.base,
        {
          height: s.height,
          paddingHorizontal: s.padH,
          backgroundColor: p.bg,
          borderColor: p.border ?? 'transparent',
          borderWidth: p.border ? 1.5 : 0,
          opacity: isDisabled ? 0.5 : 1,
        },
        fullWidth ? styles.fullWidth : null,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={p.fg} />
      ) : (
        <View style={styles.content}>
          {leading ?? (icon ? <Icon name={icon} size={s.icon} color={p.fg} strokeWidth={2.2} /> : null)}
          <Text style={[styles.label, { color: p.fg, fontSize: s.font }]}>{title}</Text>
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  label: {
    fontFamily: Fonts.semibold,
  },
});
