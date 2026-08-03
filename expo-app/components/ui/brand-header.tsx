import type { ReactNode } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import HeaderBackdrop from '@/assets/images/home-header-bg.svg';
import { Fonts, FontSizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

/** The backdrop's own proportions, used to scale it across the band. */
const BACKDROP = { w: 360, h: 199 };

interface BrandHeaderProps {
  title: string;
  subtitle?: string;
  /** Extra content under the title — an avatar block, chips, a search field. */
  children?: ReactNode;
}

/**
 * The plum band that tops every main-app screen. Shares the home header's
 * backdrop so the tabs read as one shell; `slice` keeps the blob shapes intact
 * when a tall status bar stretches the band.
 */
export function BrandHeader({ title, subtitle, children }: BrandHeaderProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const tint = useThemeColor({}, 'tint');
  const onTint = useThemeColor({}, 'onTint');

  return (
    <View style={[styles.band, { backgroundColor: tint, paddingTop: insets.top + Spacing.lg }]}>
      <HeaderBackdrop
        width={width}
        height={Math.max((width * BACKDROP.h) / BACKDROP.w, 1)}
        preserveAspectRatio="xMidYMax slice"
        style={styles.backdrop}
      />

      <Text style={[styles.title, { color: onTint }]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: onTint }]} numberOfLines={2}>
          {subtitle}
        </Text>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
    // The backdrop is drawn to the band's edges; clip whatever it overshoots.
    overflow: 'hidden',
  },
  backdrop: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  title: {
    fontSize: FontSizes.display,
    lineHeight: 30,
    fontFamily: Fonts.bold,
  },
  subtitle: {
    fontSize: FontSizes.small,
    lineHeight: 20,
    fontFamily: Fonts.italic,
    opacity: 0.9,
    marginTop: Spacing.xs,
  },
});
