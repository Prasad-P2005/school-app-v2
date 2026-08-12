import { router, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ErrorView } from '@/components/ui/error-view';
import { Loading } from '@/components/ui/loading';
import { Panel } from '@/components/ui/panel';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { accentFor, Fonts, FontSizes, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api } from '@/lib/api';
import type { PracticeDetail } from '@/lib/types';

export default function PracticeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');

  const fetcher = useCallback((signal: AbortSignal) => api.getPracticeDetail(id, { signal }), [id]);
  const { data: practice, loading, error, refreshing, refetch } = useApi<PracticeDetail>(fetcher, {
    enabled: !!id,
  });

  if (loading) return <Loading label="Loading practice…" />;
  if (error || !practice) {
    return <ErrorView message={error ?? 'Practice unavailable.'} onRetry={() => refetch()} />;
  }

  const accent = accentFor(practice.id);

  return (
    <Screen bleed refreshing={refreshing} onRefresh={() => refetch(true)}>
      <ScreenHeader
        title={practice.title}
        titleColor={accent.solid}
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
      />

      <View style={styles.body}>
        <Panel title="Instructions">
          {practice.instructions ? (
            <Text style={[styles.instructions, { color: text }]}>{practice.instructions}</Text>
          ) : (
            <Text style={[styles.instructions, { color: muted }]}>
              No instructions provided for this practice.
            </Text>
          )}
        </Panel>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
  },
  instructions: {
    fontSize: FontSizes.body,
    lineHeight: 26,
    fontFamily: Fonts.regular,
  },
});
