import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Fonts, FontSizes, Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Icon, type IconName } from './icon';

interface BadgeProps {
  label: string;
  /** Foreground (text + icon) colour. Defaults to the themed text colour. */
  color?: string;
  /** Pill background. Defaults to the muted surface. */
  background?: string;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}

/** Small rounded pill for category labels and metadata (e.g. "30 min"). */
export function Badge({ label, color, background, icon, style }: BadgeProps) {
  const text = useThemeColor({}, 'text');
  const surface = useThemeColor({}, 'surface');
  const fg = color ?? text;
  const bg = background ?? surface;

  return (
    <View style={[styles.badge, { backgroundColor: bg }, style]}>
      {icon ? <Icon name={icon} size={13} color={fg} strokeWidth={2.4} /> : null}
      <Text style={[styles.label, { color: fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Radius.pill,
    alignSelf: 'flex-start',
  },
  label: {
    fontFamily: Fonts.medium,
    fontSize: FontSizes.caption,
  },
});
