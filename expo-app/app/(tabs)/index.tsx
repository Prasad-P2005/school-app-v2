import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { CourseCard } from '@/components/ui/course-card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorView } from '@/components/ui/error-view';
import { HeroCard } from '@/components/ui/hero-card';
import { Icon, type IconName } from '@/components/ui/icon';
import { SearchBar } from '@/components/ui/search-bar';
import { SectionHeader } from '@/components/ui/section-header';
import { Skeleton } from '@/components/ui/skeleton';
import { accentFor, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api } from '@/lib/api';
import type { Subject } from '@/lib/types';

interface LearnData {
  name: string | null;
  image: string | null;
  standardName: string | null;
  subjects: Subject[];
}

const SUBJECT_ICONS: IconName[] = ['book', 'flask', 'pencil', 'bulb', 'calendar', 'list'];
const TAB_BAR_SPACE = 96;

function iconForSubject(name: string): IconName {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return SUBJECT_ICONS[sum % SUBJECT_ICONS.length];
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function LearnScreen() {
  const insets = useSafeAreaInsets();
  const tint = useThemeColor({}, 'tint');
  const onTint = useThemeColor({}, 'onTint');
  const iconColor = useThemeColor({}, 'icon');
  const reduceMotion = useReducedMotion();

  const [query, setQuery] = useState('');

  const fetcher = useCallback(async (signal: AbortSignal): Promise<LearnData> => {
    const me = await api.getMe({ signal });
    if (!me.standardId) {
      router.replace('/choose-standard');
      return { name: me.name, image: me.image, standardName: null, subjects: [] };
    }
    const data = await api.listSubjects(me.standardId, { signal });
    return { name: me.name, image: me.image, standardName: me.standardName, subjects: data.items };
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
            <Skeleton width={200} height={34} radius={10} style={{ marginTop: 4 }} />
          ) : (
            <ThemedText type="title">
              {greeting()}, {firstName} 👋
            </ThemedText>
          )}
        </View>
        <Avatar name={data?.name} uri={data?.image} size={48} online />
      </View>

      <SearchBar value={query} onChangeText={setQuery} placeholder="Search subjects" />

      <HeroCard
        title="What would you like to learn today?"
        subtitle="Pick a subject and keep your streak going."
        cta="Get started"
        icon="school"
        onPress={subjects.length > 0 ? () => router.push(`/subject/${subjects[0].id}`) : undefined}
      />

      <View style={styles.sectionRow}>
        <SectionHeader title="Your subjects" />
        <Pressable
          onPress={() => router.push('/choose-standard')}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Change standard"
          accessibilityHint="Opens the standard selection screen">
          <Badge label={standardName} icon="school" background={tint} color={onTint} />
        </Pressable>
      </View>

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
        <Animated.View
          entering={reduceMotion ? undefined : FadeInDown.delay(Math.min(index, 8) * 55).springify().damping(18)}
          style={styles.cell}>
          <CourseCard
            title={item.name}
            category="Subject"
            icon={iconForSubject(item.name)}
            accent={accentFor(item.id)}
            variant="solid"
            onPress={() => router.push(`/subject/${item.id}`)}
            accessibilityHint="Opens chapters for this subject"
          />
        </Animated.View>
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
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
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
});
