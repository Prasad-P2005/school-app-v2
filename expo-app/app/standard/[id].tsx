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
import type { Subject } from '@/lib/types';

export default function SubjectsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const icon = useThemeColor({}, 'icon');

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.listSubjects(id);
      setSubjects(data.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load subjects.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  if (loading) return <Loading label="Loading subjects…" />;
  if (error) return <ErrorView message={error} onRetry={load} />;

  if (subjects.length === 0) {
    return (
      <Screen centered>
        <IconSymbol size={48} name="book.fill" color={icon} />
        <ThemedText type="subtitle">No subjects yet</ThemedText>
      </Screen>
    );
  }

  return (
    <Screen>
      {subjects.map((subject) => (
        <Card key={subject.id} onPress={() => router.push(`/subject/${subject.id}`)} style={styles.row}>
          <View style={styles.rowInner}>
            <View style={styles.text}>
              <ThemedText type="defaultSemiBold">{subject.name}</ThemedText>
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
  text: { flex: 1 },
});
