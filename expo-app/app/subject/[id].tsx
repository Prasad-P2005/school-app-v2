import { router, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, RefreshControl, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CourseCard } from '@/components/ui/course-card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorView } from '@/components/ui/error-view';
import { Loading } from '@/components/ui/loading';
import { accentFor, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api } from '@/lib/api';
import type { ChapterSummary } from '@/lib/types';

/** Lists the chapters within a subject (route title: "Chapters"). */
export default function ChaptersScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tint = useThemeColor({}, 'tint');
  const insets = useSafeAreaInsets();

  const fetcher = useCallback(
    async (signal: AbortSignal) => {
      const data = await api.listChapters(id, { signal });
      return data.items;
    },
    [id],
  );

  const { data, loading, error, refreshing, refetch } = useApi<ChapterSummary[]>(fetcher, { enabled: !!id });

  if (loading) return <Loading label="Loading chapters…" />;
  if (error) return <ErrorView message={error} onRetry={() => refetch()} />;

  const chapters = data ?? [];

  return (
    <FlatList
      data={chapters}
      keyExtractor={(item) => item.id}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.xxl }]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => refetch(true)} tintColor={tint} colors={[tint]} />
      }
      ListEmptyComponent={<EmptyState icon="book" title="No chapters yet" />}
      renderItem={({ item, index }) => (
        <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 55).springify().damping(18)}>
          <CourseCard
            title={item.title}
            subtitle={item.description ?? undefined}
            category={`Chapter ${index + 1}`}
            icon="book"
            accent={accentFor(item.id)}
            variant="soft"
            style={styles.card}
            onPress={() => router.push(`/chapter/${item.id}`)}
            accessibilityHint="Opens this chapter"
          />
        </Animated.View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    padding: Spacing.lg,
    flexGrow: 1,
    gap: Spacing.md,
  },
  card: {
    marginBottom: 0,
  },
});
