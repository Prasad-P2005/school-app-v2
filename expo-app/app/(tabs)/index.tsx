import { router } from 'expo-router';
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
import type { Standard } from '@/lib/types';

export default function LearnScreen() {
  const tint = useThemeColor({}, 'tint');
  const icon = useThemeColor({}, 'icon');

  const [standards, setStandards] = useState<Standard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await api.listStandards();
      setStandards(data.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load standards.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (loading) return <Loading label="Loading standards…" />;
  if (error) return <ErrorView message={error} onRetry={load} />;

  if (standards.length === 0) {
    return (
      <Screen centered>
        <IconSymbol size={48} name="book.fill" color={icon} />
        <ThemedText type="subtitle">No standards yet</ThemedText>
        <ThemedText style={styles.emptyHint}>
          Content is managed by your school&apos;s admin. Check back soon.
        </ThemedText>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <ThemedText type="title">Learn</ThemedText>
        <ThemedText style={styles.subtitle}>Pick a standard to browse subjects</ThemedText>
      </View>

      {standards.map((standard) => (
        <Card
          key={standard.id}
          onPress={() => router.push(`/standard/${standard.id}`)}
          style={styles.row}>
          <View style={styles.rowInner}>
            <View style={[styles.badge, { backgroundColor: `${tint}22` }]}>
              <ThemedText style={[styles.badgeText, { color: tint }]}>{standard.order}</ThemedText>
            </View>
            <View style={styles.rowText}>
              <ThemedText type="defaultSemiBold">{standard.name}</ThemedText>
            </View>
            <IconSymbol size={20} name="chevron.right" color={icon} />
          </View>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 12,
    gap: 4,
  },
  subtitle: {
    opacity: 0.7,
  },
  row: {
    marginBottom: 10,
  },
  rowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  badge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontWeight: '700',
    fontSize: 16,
  },
  rowText: {
    flex: 1,
  },
  emptyHint: {
    textAlign: 'center',
    opacity: 0.7,
    paddingHorizontal: 24,
  },
});

