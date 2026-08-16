import { StyleSheet, Text, View } from 'react-native';

import { accentSurface, Fonts, FontSizes, Radius, Spacing, type Accent } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { ChapterProgress } from '@/lib/types';
import { ProgressBar } from './progress-bar';
import { SpeakButton } from './speak-button';

interface ChapterProgressCardProps {
  title: string;
  /** The chapter blurb, clamped to two lines here. */
  description: string | null;
  progress: ChapterProgress;
  /** The chapter's accent — the card is its soft wash. */
  accent: Accent;
}

/**
 * The summary card at the top of a chapter's path: what this unit is, how far
 * through it the child is, and a button that reads both aloud.
 *
 * The description used to be a loose grey paragraph above three accordions. It
 * lives here instead, clamped to two lines: a Class 1 child is not going to
 * read it, so it earns a corner of the card rather than a screenful, and the
 * speak button is the way it actually reaches them.
 */
export function ChapterProgressCard({ title, description, progress, accent }: ChapterProgressCardProps) {
  const scheme = useColorScheme();
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const card = useThemeColor({}, 'card');

  const spoken = [title, description].filter(Boolean).join('. ');

  return (
    <View style={[styles.card, { backgroundColor: accentSurface(accent, scheme) }]}>
      <View style={styles.head}>
        <Text style={[styles.title, { color: text }]} numberOfLines={2}>
          {title}
        </Text>
        <SpeakButton text={spoken} accent={accent.solid} describes="the chapter" />
      </View>

      {description ? (
        <Text style={[styles.description, { color: muted }]} numberOfLines={2}>
          {description}
        </Text>
      ) : null}

      {progress.total > 0 ? (
        <View style={styles.progress}>
          {/* The track is the page's card colour, not `surface` — a grey track
              disappears into the accent wash behind it. */}
          <ProgressBar
            progress={progress.done / progress.total}
            color={accent.solid}
            trackColor={card}
          />
          <Text style={[styles.count, { color: text }]}>
            {`${progress.done} of ${progress.total} done`}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.xl,
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  title: {
    flex: 1,
    fontSize: FontSizes.subtitle,
    lineHeight: 26,
    fontFamily: Fonts.bold,
  },
  description: {
    fontSize: FontSizes.small,
    lineHeight: 20,
    fontFamily: Fonts.regular,
  },
  progress: {
    marginTop: Spacing.xs,
    gap: Spacing.sm,
  },
  count: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.semibold,
  },
});
