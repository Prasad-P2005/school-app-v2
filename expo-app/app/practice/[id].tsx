import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { ErrorView } from '@/components/ui/error-view';
import { Loading } from '@/components/ui/loading';
import { Screen } from '@/components/ui/screen';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api, ApiError } from '@/lib/api';
import type { PracticeDetail } from '@/lib/types';

export default function PracticeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tint = useThemeColor({}, 'tint');

  const [practice, setPractice] = useState<PracticeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      setPractice(await api.getPracticeDetail(id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load practice.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  if (loading) return <Loading label="Loading practice…" />;
  if (error || !practice) return <ErrorView message={error ?? 'Practice unavailable.'} onRetry={load} />;

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.iconWrap}>
          <IconSymbol size={28} name="lightbulb.fill" color={tint} />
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
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  iconWrap: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#888222', alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { marginBottom: 8 },
  instructions: { fontSize: 16, lineHeight: 24 },
  muted: { opacity: 0.6 },
});
