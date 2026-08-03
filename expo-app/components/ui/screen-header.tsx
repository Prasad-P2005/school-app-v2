import type { ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Fonts, FontSizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Icon } from './icon';
import { StepIndicator } from './step-indicator';

interface ScreenHeaderProps {
  /** Centred screen title, in the brand tint. */
  title: string;
  /** Supporting line under the title. */
  subtitle?: string;
  /**
   * Full-bleed illustration above the title. Requires the parent `Screen` to
   * be in `bleed` mode so the image can reach the frame edges. The art carries
   * the content sheet's rounded corner as transparency, so it is drawn over the
   * page background with no clipping of its own.
   */
  image?: ImageSourcePropType;
  /**
   * Height of the illustration band. Only used when the source's intrinsic size
   * can't be resolved (a remote URI); bundled assets size themselves by their
   * own aspect ratio so the baked-in corner is never cropped or stretched.
   */
  imageHeight?: number;
  /** Renders a back chevron on the title row. */
  onBack?: () => void;
  /** Overrides the title colour — content screens tint theirs by subject. */
  titleColor?: string;
  /** Rendered at the right end of the title row (a badge, an action). */
  trailing?: ReactNode;
  /** Progress pills under the subtitle, e.g. `{ count: 2, current: 0 }`. */
  steps?: { count: number; current: number };
  /** Inline form-level error, centred directly under the subtitle. */
  error?: string | null;
}

/**
 * The shared onboarding/auth header: optional hero illustration, a centred
 * brand-tinted title, a supporting line, and the step pills. Matches the
 * "Create Account" / "Parent Details" / "OTP Verification" mockups.
 */
export function ScreenHeader({
  title,
  subtitle,
  image,
  imageHeight = 172,
  onBack,
  titleColor,
  trailing,
  steps,
  error,
}: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  const tint = useThemeColor({}, 'tint');
  const text = useThemeColor({}, 'text');
  const danger = useThemeColor({}, 'danger');

  // Bundled assets resolve to their intrinsic size, so the band takes the art's
  // own aspect ratio: a fixed height would crop the transparent sheet corner off
  // the bottom on a narrow screen and stretch it on a wide one.
  const resolved = typeof image === 'number' ? Image.resolveAssetSource(image) : null;
  const aspectRatio = resolved?.height ? resolved.width / resolved.height : null;

  return (
    <View>
      {image ? (
        <View style={[styles.hero, aspectRatio ? { aspectRatio } : { height: imageHeight }]}>
          <Image source={image} style={styles.heroImage} resizeMode="cover" accessibilityIgnoresInvertColors />
        </View>
      ) : null}

      <View style={[styles.body, { paddingTop: image ? Spacing.sm : insets.top + Spacing.sm }]}>
        {/* The controls get their own row. They used to be absolutely positioned
            over the centred title, which a long title (a full unit name) ran
            straight underneath — unreadable at both ends. */}
        {onBack || trailing ? (
          <View style={styles.navRow}>
            {onBack ? (
              <Pressable
                onPress={onBack}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel="Go back"
                style={styles.back}>
                <Icon name="arrow-left" size={22} color={text} strokeWidth={2.2} />
              </Pressable>
            ) : (
              <View style={styles.back} />
            )}
            {trailing}
          </View>
        ) : null}

        <Text style={[styles.title, { color: titleColor ?? tint }]} numberOfLines={3}>
          {title}
        </Text>

        {subtitle ? <Text style={[styles.subtitle, { color: text }]}>{subtitle}</Text> : null}
        {error ? <Text style={[styles.error, { color: danger }]}>{error}</Text> : null}
        {steps ? <StepIndicator count={steps.count} current={steps.current} style={styles.steps} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    width: '100%',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  body: {
    paddingHorizontal: Spacing.screen,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 32,
    marginBottom: Spacing.sm,
  },
  back: {
    height: 32,
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: FontSizes.display,
    lineHeight: 30,
    fontFamily: Fonts.bold,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FontSizes.body,
    lineHeight: 22,
    fontFamily: Fonts.regular,
    textAlign: 'center',
    marginTop: Spacing.md,
  },
  error: {
    fontSize: FontSizes.caption,
    lineHeight: 18,
    fontFamily: Fonts.regular,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  steps: {
    marginTop: Spacing.xl,
  },
});
