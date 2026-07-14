import { router, useLocalSearchParams } from 'expo-router';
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
import type { ChapterSummary } from '@/lib/types';

export default function ChaptersScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const icon = useThemeColor({}, 'icon');

  const [chapters, setChapters] = useState<ChapterSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.listChapters(id);
      setChapters(data.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load chapters.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  if (loading) return <Loading label="Loading chapters…" />;
  if (error) return <ErrorView message={error} onRetry={load} />;

  if (chapters.length === 0) {
    return (
      <Screen centered>
        <IconSymbol size={48} name="book.fill" color={icon} />
        <ThemedText type="subtitle">No chapters yet</ThemedText>
      </Screen>
    );
  }

  return (
    <Screen>
      {chapters.map((chapter) => (
        <Card key={chapter.id} onPress={() => router.push(`/chapter/${chapter.id}`)} style={styles.row}>
          <View style={styles.rowInner}>
            <View style={styles.text}>
              <ThemedText type="defaultSemiBold">{chapter.title}</ThemedText>
              {chapter.description ? (
                <ThemedText style={styles.description} numberOfLines={2}>
                  {chapter.description}
                </ThemedText>
              ) : null}
            </View>
            <IconSymbol size={20} name="chevron.right" color={icon} />
          </View>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { marginBottom: 10 },
  rowInner: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, gap: 2 },
  description: { opacity: 0.7, fontSize: 14 },
});
