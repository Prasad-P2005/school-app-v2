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
import type { ChapterDetail } from '@/lib/types';

export default function ChapterDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const icon = useThemeColor({}, 'icon');

  const [chapter, setChapter] = useState<ChapterDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      setChapter(await api.getChapterDetail(id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load chapter.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  if (loading) return <Loading label="Loading chapter…" />;
  if (error || !chapter) return <ErrorView message={error ?? 'Chapter unavailable.'} onRetry={load} />;

  return (
    <Screen>
      <View style={styles.header}>
        <ThemedText type="title">{chapter.title}</ThemedText>
        {chapter.description ? <ThemedText style={styles.description}>{chapter.description}</ThemedText> : null}
      </View>

      <SectionHeader icon="book.fill" label="Topics" count={chapter.topics.length} />
      {chapter.topics.length === 0 ? (
        <Empty label="No topics in this chapter yet." />
      ) : (
        chapter.topics.map((topic) => (
          <Card key={topic.id} onPress={() => router.push(`/topic/${topic.id}`)} style={styles.row}>
            <View style={styles.rowInner}>
              <IconSymbol size={22} name="doc.text.fill" color={icon} />
              <View style={styles.text}>
                <ThemedText type="defaultSemiBold">{topic.title}</ThemedText>
                <ThemedText style={styles.meta}>{formatDuration(topic.estimatedDuration)}</ThemedText>
              </View>
              <IconSymbol size={20} name="chevron.right" color={icon} />
            </View>
          </Card>
        ))
      )}

      <SectionHeader icon="list.bullet" label="Tests" count={chapter.tests.length} />
      {chapter.tests.length === 0 ? (
        <Empty label="No tests in this chapter yet." />
      ) : (
        chapter.tests.map((test) => (
          <Card key={test.id} onPress={() => router.push(`/test/${test.id}`)} style={styles.row}>
            <View style={styles.rowInner}>
              <IconSymbol size={22} name="doc.text.fill" color={icon} />
              <View style={styles.text}>
                <ThemedText type="defaultSemiBold">{test.title}</ThemedText>
              </View>
              <IconSymbol size={20} name="chevron.right" color={icon} />
            </View>
          </Card>
        ))
      )}

      <SectionHeader icon="lightbulb.fill" label="Practices" count={chapter.practices.length} />
      {chapter.practices.length === 0 ? (
        <Empty label="No practices in this chapter yet." />
      ) : (
        chapter.practices.map((practice) => (
          <Card key={practice.id} onPress={() => router.push(`/practice/${practice.id}`)} style={styles.row}>
            <View style={styles.rowInner}>
              <IconSymbol size={22} name="lightbulb.fill" color={icon} />
              <View style={styles.text}>
                <ThemedText type="defaultSemiBold">{practice.title}</ThemedText>
              </View>
              <IconSymbol size={20} name="chevron.right" color={icon} />
            </View>
          </Card>
        ))
      )}
    </Screen>
  );
}

function SectionHeader({ icon, label, count }: { icon: Parameters<typeof IconSymbol>[0]['name']; label: string; count: number }) {
  return (
    <View style={styles.sectionHeader}>
      <IconSymbol size={18} name={icon} color="#999" />
      <ThemedText type="subtitle">{label}</ThemedText>
      <ThemedText style={styles.count}>{count}</ThemedText>
    </View>
  );
}

function Empty({ label }: { label: string }) {
  return <ThemedText style={styles.empty}>{label}</ThemedText>;
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
}

const styles = StyleSheet.create({
  header: { marginBottom: 16, gap: 6 },
  description: { opacity: 0.7 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16, marginBottom: 6 },
  count: { opacity: 0.6, fontSize: 14 },
  row: { marginBottom: 10 },
  rowInner: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, gap: 2 },
  meta: { opacity: 0.6, fontSize: 13 },
  empty: { opacity: 0.6, fontSize: 14, paddingHorizontal: 4, marginBottom: 8 },
});
