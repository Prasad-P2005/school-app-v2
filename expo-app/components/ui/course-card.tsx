import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { type Accent, accentSurface, Fonts, FontSizes, Radius, Shadows, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Badge } from './badge';
import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';

interface CourseCardProps {
  title: string;
  subtitle?: string;
  /** Category pill label (e.g. "Subject"). */
  category?: string;
  /** Metadata pill (e.g. "12 chapters" or "30 min"). */
  meta?: string;
  metaIcon?: IconName;
  accent: Accent;
  /** `solid` = vivid fill with light text; `soft` = tinted surface with dark text. */
  variant?: 'solid' | 'soft';
  icon?: IconName;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

/** Colourful, tappable card for subjects / chapters / courses. */
export function CourseCard({
  title,
  subtitle,
  category,
  meta,
  metaIcon = 'clock',
  accent,
  variant = 'solid',
  icon = 'book',
  onPress,
  style,
  accessibilityLabel,
  accessibilityHint,
}: CourseCardProps) {
  const scheme = useColorScheme() ?? 'light';
  const text = useThemeColor({}, 'text');
  const card = useThemeColor({}, 'card');
  const shadow = useThemeColor({}, 'shadow');

  const solid = variant === 'solid';
  const bg = solid ? accent.solid : accentSurface(accent, scheme);
  const fg = solid ? accent.onSolid : text;

  // A light accent (e.g. yellow) carries a dark `onSolid`; a dark accent carries
  // white. On a solid card the chip / pill / arrow are solid white with the
  // accent (or its dark on-colour, for yellow) punched through — nothing relies
  // on transparency. Soft cards keep the existing tinted treatment.
  const lightAccent = accent.onSolid.toLowerCase() !== '#ffffff';
  const onWhite = lightAccent ? accent.onSolid : accent.solid;

  const chipBg = solid ? '#ffffff' : accent.solid;
  const chipFg = solid ? onWhite : accent.onSolid;
  const pillBg = solid ? '#ffffff' : card;
  const pillFg = solid ? onWhite : fg;
  const arrowBg = solid ? '#ffffff' : accent.solid;
  const arrowFg = solid ? onWhite : accent.onSolid;

  // Solid cards are flat, full-colour blocks — no shadow. Soft cards (inner
  // screens) keep the neutral elevation so they separate from the background.
  const cardShadow = solid ? null : { ...Shadows.card, shadowColor: shadow };

  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.97}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityHint={accessibilityHint}
      style={[styles.card, { backgroundColor: bg }, cardShadow, style]}>
      <View style={styles.topRow}>
        <View style={[styles.iconChip, { backgroundColor: chipBg }]}>
          <Icon name={icon} size={22} color={chipFg} strokeWidth={2} />
        </View>
        {category ? <Badge label={category} background={pillBg} color={pillFg} /> : null}
      </View>

      <Text style={[styles.title, { color: fg }]} numberOfLines={2}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: fg }]} numberOfLines={2}>
          {subtitle}
        </Text>
      ) : null}

      <View style={styles.footer}>
        {meta ? <Badge label={meta} icon={metaIcon} background={pillBg} color={pillFg} /> : <View />}
        <View style={[styles.arrow, { backgroundColor: arrowBg }]}>
          <Icon name="arrow-right" size={18} color={arrowFg} strokeWidth={2.4} />
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.xxl,
    padding: Spacing.lg,
    gap: Spacing.sm,
    minHeight: 130,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  iconChip: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: Fonts.semibold,
    fontSize: FontSizes.body,
    lineHeight: 22,
  },
  subtitle: {
    fontFamily: Fonts.regular,
    fontSize: FontSizes.small,
    lineHeight: 18,
    opacity: 0.85,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  arrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
