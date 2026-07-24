import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Appear } from '@/components/ui/appear';
import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { CourseCard } from '@/components/ui/course-card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorView } from '@/components/ui/error-view';
import { HeroCard } from '@/components/ui/hero-card';
import { Icon, type IconName } from '@/components/ui/icon';
import { ProgressBar } from '@/components/ui/progress-bar';
import { SearchBar } from '@/components/ui/search-bar';
import { SectionHeader } from '@/components/ui/section-header';
import { Skeleton } from '@/components/ui/skeleton';
import { accentFor, fontFor, Radius, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api } from '@/lib/api';
import type { OngoingTopic, Subject } from '@/lib/types';

interface LearnData {
  name: string | null;
  image: string | null;
  standardName: string | null;
  subjects: Subject[];
  ongoingTopic: OngoingTopic | null;
}

const SUBJECT_ICONS: IconName[] = ['book', 'flask', 'pencil', 'bulb', 'calendar', 'list'];
const TAB_BAR_SPACE = 96;

function iconForSubject(name: string): IconName {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return SUBJECT_ICONS[sum % SUBJECT_ICONS.length];
}

/**
 * Greeting lines per time of day — a plain one first, then lighter ones so the
 * header has some personality without becoming noisy.
 */
const GREETINGS = {
  morning: [
    'Good morning',
    'Rise and shine',
    'Morning! Fresh brain, fresh start',
    'Early bird mode',
    'A new day, a new chapter',
  ],
  afternoon: [
    'Good afternoon',
    'Afternoon! Keep it rolling',
    'Halfway there',
    'Post-lunch power hour',
    'Still going strong',
  ],
  evening: [
    'Good evening',
    'Evening! One more topic?',
    'Winding down, levelling up',
    'Night-shift scholar',
    'Finish the day strong',
  ],
} as const;

function slotFor(hour: number): keyof typeof GREETINGS {
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

/**
 * Picks a line deterministically from the day + slot rather than at random.
 *
 * This header re-renders on every keystroke in the search bar, so a random pick
 * would make the greeting flicker while the student types. Seeding off the date
 * keeps it stable all session, but still varies day to day.
 */
function greeting(now: Date = new Date()): string {
  const slot = slotFor(now.getHours());
  const lines = GREETINGS[slot];
  const seed = now.getFullYear() * 372 + now.getMonth() * 31 + now.getDate();
  return lines[seed % lines.length];
}

/**
 * Full-width resume card shown in place of the generic `HeroCard` once the
 * student has history. Coloured with the same `accentFor(subjectId)` used by
 * that subject's card in the grid below, so it reads as "the blue subject"
 * consistently across the screen.
 */
function ContinueLearningCard({ topic }: { topic: OngoingTopic }) {
  const accent = accentFor(topic.subjectId);
  const fg = accent.onSolid;
  // A light accent (yellow) carries a dark `onSolid`; icons drawn on the white
  // chip need the accent's own hue (or its dark on-colour) to stay visible —
  // the same computation CourseCard uses for its solid variant.
  const isLightAccent = accent.onSolid.toLowerCase() !== '#ffffff';
  const onWhite = isLightAccent ? accent.onSolid : accent.solid;
  const trackColor = isLightAccent ? 'rgba(27, 42, 107, 0.18)' : 'rgba(255, 255, 255, 0.3)';

  return (
    <Card
      onPress={() => router.push(`/topic/${topic.topicId}`)}
      background={accent.solid}
      elevated={false}
      style={styles.continueCard}
      accessibilityLabel={`Continue learning: ${topic.topicTitle}`}
      accessibilityHint="Opens where you left off in this topic">
      <View style={styles.continueTopRow}>
        <View style={[styles.continueIcon, { backgroundColor: '#ffffff' }]}>
          <Icon name="play" size={16} color={onWhite} strokeWidth={2.4} />
        </View>
        <ThemedText type="caption" style={[styles.eyebrow, { color: fg }]}>
          CONTINUE LEARNING
        </ThemedText>
      </View>

      <ThemedText type="subtitle" style={[styles.continueTitle, { color: fg }]} numberOfLines={2}>
        {topic.topicTitle}
      </ThemedText>
      <ThemedText type="small" style={[styles.continueSubtitle, { color: fg }]} numberOfLines={1}>
        {topic.chapterTitle} • {topic.subjectName}
      </ThemedText>

      <View style={styles.progressRow}>
        <ProgressBar
          progress={topic.subjectPercent / 100}
          color={fg}
          trackColor={trackColor}
          style={styles.progressBar}
        />
        <ThemedText type="caption" style={[styles.progressLabel, { color: fg }]} numberOfLines={1}>
          {topic.subjectViewedTopics}/{topic.subjectTotalTopics}
        </ThemedText>
      </View>

      <View style={styles.resumeRow}>
        <ThemedText type="defaultSemiBold" style={{ color: fg }}>
          Resume
        </ThemedText>
        <View style={[styles.resumeArrow, { backgroundColor: '#ffffff' }]}>
          <Icon name="arrow-right" size={18} color={onWhite} strokeWidth={2.4} />
        </View>
      </View>
    </Card>
  );
}

export default function LearnScreen() {
  const insets = useSafeAreaInsets();
  const tint = useThemeColor({}, 'tint');
  const iconColor = useThemeColor({}, 'icon');

  const [query, setQuery] = useState('');

  const fetcher = useCallback(async (signal: AbortSignal): Promise<LearnData> => {
    const me = await api.getMe({ signal });
    // The onboarding gate guarantees a verified profile with a standard set
    // before the tabs mount, so standardId is present here.
    const [data, ongoingTopic] = await Promise.all([
      api.listSubjects(me.standardId as string, { signal }),
      // Best-effort: a brand-new student (or a request that fails before the
      // backend ships this endpoint) simply has no history — never let it
      // break the Learn tab.
      api.getOngoingTopic({ signal }).catch(() => null),
    ]);
    return {
      name: me.fullName ?? me.name,
      image: me.image,
      standardName: me.standardName,
      subjects: data.items,
      ongoingTopic,
    };
  }, []);

  const { data, loading, error, refreshing, refetch } = useApi(fetcher);

  const subjects = useMemo(() => data?.subjects ?? [], [data]);
  const filtered = useMemo(
    () => subjects.filter((s) => s.name.toLowerCase().includes(query.trim().toLowerCase())),
    [subjects, query],
  );

  if (error) return <ErrorView message={error} onRetry={() => refetch()} />;

  const firstName = (data?.name ?? '').trim().split(/\s+/)[0] || 'there';
  const standardName = data?.standardName ?? '—';
  const today = new Date().toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

  const header = (
    <View style={styles.headerBlock}>
      <View style={styles.greetRow}>
        <View style={styles.greetText}>
          <ThemedText type="small" style={styles.date}>
            {today}
          </ThemedText>
          {loading ? (
            <Skeleton width={150} height={18} radius={6} style={{ marginTop: 4 }} />
          ) : (
            <ThemedText type="small" style={styles.greeting}>
              {greeting()}, {firstName} 👋
            </ThemedText>
          )}
        </View>
        {/* Analytics is a bottom-bar tab, so a header shortcut to it here would
            just duplicate the control sitting an inch below it. */}
        <Avatar name={data?.name} uri={data?.image} size={48} online />
      </View>

      <SearchBar value={query} onChangeText={setQuery} placeholder="Search subjects" />

      {loading ? (
        <Skeleton height={190} radius={Radius.xl} />
      ) : data?.ongoingTopic ? (
        <Appear>
          <ContinueLearningCard topic={data.ongoingTopic} />
        </Appear>
      ) : (
        <HeroCard
          title="What would you like to learn today?"
          subtitle="Pick a subject and keep your streak going."
          cta="Get started"
          icon="school"
          onPress={subjects.length > 0 ? () => router.push(`/subject/${subjects[0].id}`) : undefined}
        />
      )}

      <SectionHeader title="Your subjects" />

      {loading ? (
        <View style={styles.skeletonGrid}>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} width="48%" height={130} radius={28} />
          ))}
        </View>
      ) : null}
    </View>
  );

  return (
    <FlatList
      data={loading ? [] : filtered}
      keyExtractor={(item) => item.id}
      numColumns={2}
      columnWrapperStyle={styles.column}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + Spacing.md, paddingBottom: insets.bottom + TAB_BAR_SPACE },
      ]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => refetch(true)} tintColor={tint} colors={[tint]} />
      }
      ListHeaderComponent={header}
      ListEmptyComponent={
        loading ? null : query ? (
          <View style={styles.emptySearch}>
            <Icon name="search" size={28} color={iconColor} />
            <ThemedText style={styles.emptySearchText}>No subjects match “{query}”.</ThemedText>
          </View>
        ) : (
          <EmptyState
            icon="book"
            title="No subjects yet"
            hint={`Content for ${standardName} is managed by your school's admin.`}
          />
        )
      }
      renderItem={({ item, index }) => (
        <Appear delay={Math.min(index, 8) * 55} style={styles.cell}>
          <CourseCard
            title={item.name}
            category="Subject"
            icon={iconForSubject(item.name)}
            accent={accentFor(item.id)}
            variant="solid"
            onPress={() => router.push(`/subject/${item.id}`)}
            accessibilityHint="Opens chapters for this subject"
          />
        </Appear>
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: Spacing.lg,
    flexGrow: 1,
  },
  headerBlock: {
    gap: Spacing.md,
  },
  greetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  greetText: {
    flex: 1,
  },
  date: {
    opacity: 0.6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  // A quiet label rather than a headline — the page's weight belongs to the
  // Continue-learning card and the subject grid. Semibold gives it just enough
  // presence at this size; the opacity stays high because dimmed bold reads muddy.
  greeting: {
    ...fontFor('semibold'),
    opacity: 0.9,
    marginTop: 2,
  },
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.md,
    marginTop: Spacing.xs,
  },
  column: {
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  cell: {
    flex: 1,
  },
  emptySearch: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.xl,
  },
  emptySearchText: {
    opacity: 0.7,
  },
  continueCard: {
    gap: Spacing.sm,
  },
  continueTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  continueIcon: {
    width: 28,
    height: 28,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: {
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  continueTitle: {
    marginTop: Spacing.xs,
  },
  continueSubtitle: {
    opacity: 0.9,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  progressBar: {
    flex: 1,
  },
  progressLabel: {
    minWidth: 40,
    textAlign: 'right',
  },
  resumeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  resumeArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
