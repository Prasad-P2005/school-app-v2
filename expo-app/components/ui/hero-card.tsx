import { StyleSheet, Text, View } from 'react-native';

import { Fonts, FontSizes, Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Button } from './button';
import { Icon, type IconName } from './icon';

interface HeroCardProps {
  title: string;
  subtitle?: string;
  cta?: string;
  onPress?: () => void;
  icon?: IconName;
  /** Vivid background. Defaults to the brand tint. */
  background?: string;
}

/** Full-width welcome banner: title, subtitle, CTA and a decorative glyph. */
export function HeroCard({ title, subtitle, cta = 'Get started', onPress, icon = 'school', background }: HeroCardProps) {
  const tint = useThemeColor({}, 'tint');
  const onTint = useThemeColor({}, 'onTint');
  const bg = background ?? tint;

  return (
    <View style={[styles.card, { backgroundColor: bg }]}>
      <View style={styles.left}>
        <Text style={[styles.title, { color: onTint }]}>{title}</Text>
        {subtitle ? <Text style={[styles.subtitle, { color: onTint }]}>{subtitle}</Text> : null}
        {onPress ? <Button title={cta} variant="light" size="sm" onPress={onPress} style={styles.cta} /> : null}
      </View>
      <View style={styles.iconWrap}>
        <Icon name={icon} size={52} color={onTint} strokeWidth={1.5} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.xxl,
    padding: Spacing.xl,
    gap: Spacing.md,
    overflow: 'hidden',
  },
  left: {
    flex: 1,
    gap: Spacing.xs,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: FontSizes.subtitle,
    lineHeight: 26,
  },
  subtitle: {
    fontFamily: Fonts.regular,
    fontSize: FontSizes.small,
    lineHeight: 18,
    opacity: 0.9,
  },
  cta: {
    marginTop: Spacing.md,
    alignSelf: 'flex-start',
  },
  iconWrap: {
    width: 84,
    height: 84,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
