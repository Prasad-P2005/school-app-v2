import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Fonts, FontSizes, Radius, Sizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { OngoingTopic } from '@/lib/types';

const THUMB = require('@/assets/images/continue-thumb.png');
const BANNER_ART = require('@/assets/images/continue-banner-art.png');
const BANNER_DETAILS = require('@/assets/images/continue-banner-details.png');

interface ContinueLearningCardProps {
  topic: OngoingTopic;
  onPress: () => void;
}

/**
 * The resume card: where the student left off, with a thumbnail and a single
 * Continue action.
 *
 * The thumbnail is a fixed illustration, not the topic's own image — the
 * ongoing-topic payload carries no artwork, and a card that sometimes has a
 * picture and sometimes doesn't reflows the whole row.
 */
export function ContinueLearningCard({ topic, onPress }: ContinueLearningCardProps) {
  const mint = useThemeColor({}, 'mint');
  const mintEdge = useThemeColor({}, 'mintEdge');
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const success = useThemeColor({}, 'success');
  const tint = useThemeColor({}, 'tint');

  return (
    <View style={[styles.card, { backgroundColor: mint, borderColor: mintEdge }]}>
      <Text style={[styles.cardTitle, { color: text }]}>Continue Learning</Text>

      <View style={styles.row}>
        <Image source={THUMB} style={styles.thumb} resizeMode="cover" accessibilityIgnoresInvertColors />

        <View style={styles.meta}>
          <Text style={[styles.eyebrow, { color: muted }]} numberOfLines={1}>
            {topic.subjectName} • {topic.chapterTitle}
          </Text>
          <Text style={[styles.topic, { color: success }]} numberOfLines={2}>
            {topic.topicTitle}
          </Text>

          {/* A compact pill, not a full-size `Button`: the card is a summary
              and a 52pt CTA inside it outweighs the content it belongs to.
              Hit-slop carries the target back over MIN_TOUCH_TARGET. */}
          <PressableScale
            onPress={onPress}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Continue ${topic.topicTitle}`}
            accessibilityHint="Opens where you left off"
            style={[styles.cta, { backgroundColor: tint }]}>
            <Icon name="play" size={12} color="#ffffff" strokeWidth={2.4} />
            <Text style={styles.ctaLabel} numberOfLines={1}>
              Continue
            </Text>
          </PressableScale>
        </View>
      </View>
    </View>
  );
}

interface LearningBannerProps {
  onPress?: () => void;
}

/**
 * Shown in place of the resume card until the student has opened a topic. Same
 * slot, same height class — the home screen's first block never jumps between
 * an empty and a returning student.
 */
export function LearningBanner({ onPress }: LearningBannerProps) {
  const banner = useThemeColor({}, 'banner');
  const bannerAlt = useThemeColor({}, 'bannerAlt');
  const text = useThemeColor({}, 'text');
  const tint = useThemeColor({}, 'tint');
  const link = useThemeColor({}, 'link');

  return (
    <PressableScale
      onPress={onPress}
      disabled={!onPress}
      scaleTo={0.98}
      accessibilityRole="button"
      accessibilityLabel="Continue learning"
      style={styles.banner}>
      <LinearGradient colors={[banner, bannerAlt] as const} style={StyleSheet.absoluteFill} />
      {/* Mint blobs and gold stars, already in the banner's own palette — drawn
          as-is rather than tinted, which would flatten the stars into it. */}
      <Image
        source={BANNER_DETAILS}
        style={styles.bannerDetails}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />
      <Image source={BANNER_ART} style={styles.bannerArt} resizeMode="contain" accessibilityIgnoresInvertColors />

      <View style={styles.bannerCopy}>
        <Text style={[styles.bannerLine, { color: text }]}>Learning is a</Text>
        <Text style={[styles.bannerLine, { color: link }]}>magical</Text>
        <Text style={[styles.bannerLine, { color: tint }]}>adventure!</Text>

        {/* Short label on purpose: the copy column is narrowed by the artwork,
            and "Continue Learning" wraps to two lines inside the pill. */}
        <View style={[styles.bannerCta, { backgroundColor: tint }]}>
          <Icon name="play" size={12} color="#ffffff" strokeWidth={2.4} />
          <Text style={styles.bannerCtaLabel} numberOfLines={1}>
            Continue
          </Text>
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderWidth: Sizes.fieldBorder,
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  cardTitle: {
    fontSize: FontSizes.body,
    fontFamily: Fonts.bold,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  thumb: {
    width: 132,
    height: 96,
    borderRadius: Radius.md,
    overflow: 'hidden',
  },
  meta: {
    flex: 1,
    justifyContent: 'space-between',
  },
  eyebrow: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.regular,
  },
  topic: {
    fontSize: FontSizes.small,
    lineHeight: 20,
    fontFamily: Fonts.semibold,
    marginTop: 2,
  },
  cta: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    marginTop: Spacing.sm,
    height: 36,
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.sm,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaLabel: {
    color: '#ffffff',
    fontSize: FontSizes.caption,
    fontFamily: Fonts.semibold,
  },
  banner: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    minHeight: 150,
    justifyContent: 'center',
  },
  bannerDetails: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    opacity: 0.9,
  },
  bannerArt: {
    position: 'absolute',
    right: -8,
    bottom: 0,
    width: 168,
    height: 150,
  },
  bannerCopy: {
    paddingVertical: Spacing.lg,
    paddingLeft: Spacing.lg,
    paddingRight: 150,
  },
  bannerLine: {
    fontSize: FontSizes.subtitle,
    lineHeight: 24,
    fontFamily: Fonts.bold,
  },
  bannerCta: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    marginTop: Spacing.md,
    height: 36,
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.pill,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerCtaLabel: {
    color: '#ffffff',
    fontSize: FontSizes.caption,
    fontFamily: Fonts.semibold,
  },
});
