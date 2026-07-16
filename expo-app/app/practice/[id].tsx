import { useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { ErrorView } from '@/components/ui/error-view';
import { Icon } from '@/components/ui/icon';
import { Loading } from '@/components/ui/loading';
import { Screen } from '@/components/ui/screen';
import { Accents, Radius, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { api } from '@/lib/api';
import type { PracticeDetail } from '@/lib/types';

const ACCENT = Accents[2]; // orange

export default function PracticeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const fetcher = useCallback((signal: AbortSignal) => api.getPracticeDetail(id, { signal }), [id]);
  const { data: practice, loading, error, refreshing, refetch } = useApi<PracticeDetail>(fetcher, { enabled: !!id });

  if (loading) return <Loading label="Loading practice…" />;
  if (error || !practice) return <ErrorView message={error ?? 'Practice unavailable.'} onRetry={() => refetch()} />;

  return (
    <Screen onRefresh={() => refetch(true)} refreshing={refreshing}>
      <View style={styles.header}>
        <View style={[styles.iconWrap, { backgroundColor: ACCENT.soft }]}>
          <Icon name="bulb" size={30} color={ACCENT.solid} strokeWidth={2} />
        </View>
        <ThemedText type="title">{practice.title}</ThemedText>
      </View>

      <Card>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Instructions
        </ThemedText>
        {practice.instructions ? (
          <ThemedText style={styles.instructions}>{practice.instructions}</ThemedText>
        ) : (
          <ThemedText style={styles.muted}>No instructions provided for this practice.</ThemedText>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'flex-start', gap: Spacing.md, marginBottom: Spacing.lg },
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: { marginBottom: Spacing.sm },
  instructions: { fontSize: 16, lineHeight: 26 },
  muted: { opacity: 0.6 },
});
