import { router, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Appear } from '@/components/ui/appear';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorView } from '@/components/ui/error-view';
import { Icon } from '@/components/ui/icon';
import { Loading } from '@/components/ui/loading';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { UnitCard } from '@/components/ui/unit-card';
import { accentAt, Fonts, FontSizes, Radius, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api, invalidateProfile } from '@/lib/api';
import { subjectVisual } from '@/lib/subject-visuals';
import type { ChapterSummary, Subject } from '@/lib/types';

interface SubjectData {
  subject: Subject | null;
  chapters: ChapterSummary[];
  /** 0-100 for this subject, or null when analytics is unavailable. */
  percent: number | null;
}

/**
 * A subject's units.
 *
 * "Unit" is the design's name for what the API calls a chapter — there is no
 * level between subject and chapter in the data. The card shows the chapter's
 * own title so the label stays honest about what opens.
 */
export default function SubjectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const success = useThemeColor({}, 'success');
  const searchField = useThemeColor({}, 'searchField');
  const tint = useThemeColor({}, 'tint');
  const { width: windowWidth } = useWindowDimensions();

  const fetcher = useCallback(
    async (signal: AbortSignal): Promise<SubjectData> => {
      const [chapters, me, analytics] = await Promise.all([
        api.listChapters(id, { signal }),
        api.getMe({ signal }),
        api.getAnalytics({ signal }).catch(() => null),
      ]);
      // There is no "get one subject" endpoint, so the name comes from the list
      // for the student's standard.
      const subjects = await api.listSubjects(me.standardId as string, { signal });
      return {
        subject: subjects.items.find((s) => s.id === id) ?? null,
        chapters: chapters.items,
        percent: analytics?.coverage.find((c) => c.subjectId === id)?.percent ?? null,
      };
    },
    [id],
  );

  const { data, loading, error, refreshing, refetch } = useApi<SubjectData>(fetcher, { enabled: !!id });

  if (loading) return <Loading label="Loading units…" />;
  if (error) return <ErrorView message={error} onRetry={() => refetch()} />;

  const subject = data?.subject ?? null;
  const chapters = data?.chapters ?? [];
  const percent = data?.percent;
  const hero = subject ? subjectVisual(subject).hero : null;

  // Sized from the window rather than `width: '100%'` + `aspectRatio`: nested
  // inside the padded body of the screen's scroll view, the percentage never
  // resolved, so the Image fell back to its intrinsic size (963x564 read as dp)
  // and rendered as a tall band running off the right edge. Explicit numbers
  // can't fall back. The ratio comes from the asset so new artwork just works.
  const resolvedHero = hero ? Image.resolveAssetSource(hero) : null;
  const heroRatio = resolvedHero?.height ? resolvedHero.width / resolvedHero.height : 16 / 9;
  const heroWidth = Math.max(0, windowWidth - Spacing.lg * 2);
  const heroHeight = Math.round(heroWidth / heroRatio);

  return (
    <Screen bleed refreshing={refreshing} onRefresh={() => {
            // A pull-to-refresh must bypass the cached profile.
            invalidateProfile();
            refetch(true);
          }}>
      <ScreenHeader
        title={subject?.name ?? 'Subject'}
        titleColor={text}
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
      />

      <View style={styles.body}>
        {hero ? (
          <Image
            source={hero}
            style={[styles.hero, { width: heroWidth, height: heroHeight }]}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
          />
        ) : null}

        <View style={styles.metaRow}>
          <View style={[styles.pill, { backgroundColor: searchField }]}>
            <Icon name="book" size={16} color={tint} strokeWidth={2} />
            <Text style={[styles.pillLabel, { color: text }]}>
              {chapters.length} {chapters.length === 1 ? 'Unit' : 'Units'}
            </Text>
          </View>

          <View style={[styles.progress, { backgroundColor: searchField }]}>
            <Text style={[styles.progressLabel, { color: text }]} numberOfLines={1}>
              Overall progress
            </Text>
            <ProgressBar
              progress={(percent ?? 0) / 100}
              color={success}
              trackColor="#ffffff"
              height={8}
              style={styles.progressBar}
            />
            <Text style={[styles.progressValue, { color: percent == null ? muted : success }]}>
              {percent == null ? '—' : `${percent}%`}
            </Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: text }]}>Units</Text>

        {chapters.length === 0 ? (
          <EmptyState icon="book" title="No units yet" hint="Your school's admin adds content here." />
        ) : (
          <View style={styles.list}>
            {chapters.map((chapter, index) => (
              <Appear key={chapter.id} delay={Math.min(index, 8) * 50}>
                <UnitCard
                  number={index + 1}
                  title={chapter.title}
                  meta={chapter.description ?? 'Tap to see topics'}
                  // Keyed on the chapter's own `order`, not this list's index, so
                  // the colour matches the one its path uses inside — the chapter
                  // screen has `order` but no idea where it sat in this list.
                  accent={accentAt(chapter.order - 1)}
                  onPress={() => router.push(`/chapter/${chapter.id}`)}
                />
              </Appear>
            ))}
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    gap: Spacing.xl,
  },
  hero: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    height: 40,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.sm,
    overflow: 'hidden',
  },
  pillLabel: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.semibold,
  },
  progress: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    height: 40,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.sm,
    overflow: 'hidden',
  },
  progressLabel: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.regular,
  },
  progressBar: {
    flex: 1,
  },
  progressValue: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.semibold,
  },
  sectionTitle: {
    fontSize: FontSizes.subtitle,
    fontFamily: Fonts.bold,
  },
  list: {
    gap: Spacing.lg,
    marginTop: -Spacing.sm,
  },
});
