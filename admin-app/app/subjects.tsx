import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Appear } from '@/components/ui/appear';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorView } from '@/components/ui/error-view';
import { Icon } from '@/components/ui/icon';
import { Loading } from '@/components/ui/loading';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SearchBar } from '@/components/ui/search-bar';
import { SubjectCard } from '@/components/ui/subject-card';
import { Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api, invalidateProfile } from '@/lib/api';
import type { Subject } from '@/lib/types';

/** Columns in the grid, per the mockup. */
const COLUMNS = 3;

export default function SubjectsScreen() {
  const iconColor = useThemeColor({}, 'icon');
  const { width } = useWindowDimensions();
  const [query, setQuery] = useState('');

  // Percentage widths can't account for the row gaps, so the cell is measured:
  // the gutters and the two gaps come off the frame before the split.
  const cellWidth = (width - 2 * Spacing.lg - (COLUMNS - 1) * Spacing.md) / COLUMNS;

  const fetcher = useCallback(async (signal: AbortSignal): Promise<Subject[]> => {
    const me = await api.getMe({ signal });
    const data = await api.listSubjects(me.standardId as string, { signal });
    return data.items;
  }, []);

  const { data, loading, error, refreshing, refetch } = useApi(fetcher);

  const subjects = useMemo(() => data ?? [], [data]);
  const filtered = useMemo(
    () => subjects.filter((s) => s.name.toLowerCase().includes(query.trim().toLowerCase())),
    [subjects, query],
  );

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/(tabs)');
  }

  if (loading) return <Loading label="Loading subjects…" />;
  if (error) return <ErrorView message={error} onRetry={() => refetch()} />;

  return (
    <Screen bleed refreshing={refreshing} onRefresh={() => {
            // A pull-to-refresh must bypass the cached profile.
            invalidateProfile();
            refetch(true);
          }}>
      <ScreenHeader title="Subjects" onBack={handleBack} />

      <View style={styles.body}>
        <SearchBar value={query} onChangeText={setQuery} placeholder="Search" />

        {filtered.length === 0 ? (
          query ? (
            <View style={styles.empty}>
              <Icon name="search" size={28} color={iconColor} />
              <ThemedText style={styles.emptyText}>No subjects match “{query}”.</ThemedText>
            </View>
          ) : (
            <EmptyState
              icon="book"
              title="No subjects yet"
              hint="Content for your standard is managed by your school's admin."
            />
          )
        ) : (
          // Plain rows rather than a FlatList: this screen already has one
          // scroller and nesting a second breaks it (see AGENTS.md).
          <View style={styles.grid}>
            {filtered.map((subject, index) => (
              <Appear key={subject.id} delay={Math.min(index, 8) * 50} style={{ width: cellWidth }}>
                <SubjectCard subject={subject} onPress={() => router.push(`/subject/${subject.id}`)} />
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
    // App-shell gutter (16), not the 20 the forms use — see DESIGN_SYSTEM §2.
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    gap: Spacing.xl,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  empty: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.xxl,
  },
  emptyText: {
    opacity: 0.7,
  },
});
