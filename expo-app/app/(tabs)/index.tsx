import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ContinueLearningCard, LearningBanner } from '@/components/home/continue-learning-card';
import { HomeHeader } from '@/components/home/home-header';
import { SubjectCreditsCard, type SubjectCredit } from '@/components/home/subject-credits-card';
import { ThemedText } from '@/components/themed-text';
import { Appear } from '@/components/ui/appear';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorView } from '@/components/ui/error-view';
import { Icon } from '@/components/ui/icon';
import { Skeleton } from '@/components/ui/skeleton';
import { SubjectCard, SUBJECT_CARD_HEIGHT } from '@/components/ui/subject-card';
import { Fonts, FontSizes, Radius, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api, invalidateProfile } from '@/lib/api';
import type { Analytics, OngoingTopic, Subject } from '@/lib/types';

interface LearnData {
  name: string | null;
  image: string | null;
  standardName: string | null;
  subjects: Subject[];
  ongoingTopic: OngoingTopic | null;
  analytics: Analytics | null;
}

/**
 * Breathing room under the last card. The tab bar is part of the layout now
 * (it no longer floats over the content), so this is spacing, not clearance.
 */
const BOTTOM_SPACE = Spacing.xxl;

/** Subjects shown on the home row; the rest live behind View All. */
const ROW_LIMIT = 3;

/** Subjects shown in the credits strip. */
const CREDIT_LIMIT = 4;

export default function LearnScreen() {
  const insets = useSafeAreaInsets();
  const tint = useThemeColor({}, 'tint');
  const iconColor = useThemeColor({}, 'icon');
  const text = useThemeColor({}, 'text');
  const link = useThemeColor({}, 'link');

  const [query, setQuery] = useState('');

  const fetcher = useCallback(async (signal: AbortSignal): Promise<LearnData> => {
    const me = await api.getMe({ signal });
    // The onboarding gate guarantees a verified profile with a standard set
    // before the tabs mount, so standardId is present here.
    const [data, ongoingTopic, analytics] = await Promise.all([
      api.listSubjects(me.standardId as string, { signal }),
      // Best-effort: a brand-new student (or a request that fails before the
      // backend ships this endpoint) simply has no history — never let it
      // break the Learn tab.
      api.getOngoingTopic({ signal }).catch(() => null),
      api.getAnalytics({ signal }).catch(() => null),
    ]);
    return {
      name: me.fullName ?? me.name,
      image: me.image,
      standardName: me.standardName,
      subjects: data.items,
      ongoingTopic,
      analytics,
    };
  }, []);

  const { data, loading, error, refreshing, refetch } = useApi(fetcher);

  const subjects = useMemo(() => data?.subjects ?? [], [data]);
  const filtered = useMemo(
    () => subjects.filter((s) => s.name.toLowerCase().includes(query.trim().toLowerCase())),
    [subjects, query],
  );

  /**
   * The design's "credits" figure has no field behind it yet, so the strip
   * shows how many topics the student has opened in each subject — the closest
   * thing the API earns per subject. Swap the source here once the backend
   * exposes real credits; nothing else needs to change.
   */
  const credits = useMemo<SubjectCredit[]>(() => {
    const coverage = data?.analytics?.coverage ?? [];
    return subjects.slice(0, CREDIT_LIMIT).map((subject) => ({
      subject,
      value: coverage.find((c) => c.subjectId === subject.id)?.viewedTopics ?? 0,
    }));
  }, [subjects, data]);

  if (error) return <ErrorView message={error} onRetry={() => refetch()} />;

  const row = filtered.slice(0, ROW_LIMIT);

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={{ paddingBottom: BOTTOM_SPACE }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            // A pull-to-refresh must bypass the cached profile.
            invalidateProfile();
            refetch(true);
          }}
          tintColor={tint}
          colors={[tint]}
          progressViewOffset={insets.top}
        />
      }>
      <HomeHeader
        name={data?.name ?? null}
        image={data?.image}
        query={query}
        onChangeQuery={setQuery}
      />

      <View style={styles.body}>
        {loading ? (
          <Skeleton height={150} radius={Radius.lg} />
        ) : data?.ongoingTopic ? (
          <Appear>
            <ContinueLearningCard
              topic={data.ongoingTopic}
              onPress={() => router.push(`/topic/${data.ongoingTopic!.topicId}`)}
            />
          </Appear>
        ) : (
          <Appear>
            <LearningBanner
              onPress={subjects.length > 0 ? () => router.push(`/subject/${subjects[0].id}`) : undefined}
            />
          </Appear>
        )}

        {loading ? <Skeleton height={110} radius={Radius.lg} /> : <SubjectCreditsCard items={credits} />}

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: text }]}>Subjects</Text>
          {subjects.length > 0 ? (
            <Pressable
              onPress={() => router.push('/subjects')}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="View all subjects">
              <Text style={[styles.viewAll, { color: link }]}>View All</Text>
            </Pressable>
          ) : null}
        </View>

        {loading ? (
          <View style={styles.row}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} height={SUBJECT_CARD_HEIGHT} radius={Radius.lg} style={styles.cell} />
            ))}
          </View>
        ) : row.length > 0 ? (
          // A horizontal scroller here would be a second scroll region on a
          // screen that already has one (see AGENTS.md), so the row fits three
          // across and View All opens the full grid.
          <View style={styles.row}>
            {row.map((subject, index) => (
              <Appear key={subject.id} delay={index * 60} style={styles.cell}>
                <SubjectCard subject={subject} onPress={() => router.push(`/subject/${subject.id}`)} />
              </Appear>
            ))}
          </View>
        ) : query ? (
          <View style={styles.emptySearch}>
            <Icon name="search" size={28} color={iconColor} />
            <ThemedText style={styles.emptySearchText}>No subjects match “{query}”.</ThemedText>
          </View>
        ) : (
          <EmptyState
            icon="book"
            title="No subjects yet"
            hint={`Content for ${data?.standardName ?? 'your standard'} is managed by your school's admin.`}
          />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    gap: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
  },
  sectionTitle: {
    fontSize: FontSizes.subtitle,
    fontFamily: Fonts.bold,
  },
  viewAll: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.semibold,
    textDecorationLine: 'underline',
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  cell: { flex: 1 },
  emptySearch: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.xl,
  },
  emptySearchText: {
    opacity: 0.7,
  },
});
