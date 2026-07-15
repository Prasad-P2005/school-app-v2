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
import type { StudentProfile, Subject } from '@/lib/types';

export default function LearnScreen() {
  const tint = useThemeColor({}, 'tint');
  const icon = useThemeColor({}, 'icon');

  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const me = await api.getMe();
      // No standard chosen yet → send the student through onboarding.
      if (!me.standardId) {
        router.replace('/choose-standard');
        return;
      }
      setProfile(me);
      const data = await api.listSubjects(me.standardId);
      setSubjects(data.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load your subjects.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (loading) return <Loading label="Loading your standard…" />;
  if (error) return <ErrorView message={error} onRetry={load} />;

  if (subjects.length === 0) {
    return (
      <Screen centered>
        <IconSymbol size={48} name="book.fill" color={icon} />
        <ThemedText type="subtitle">No subjects yet</ThemedText>
        <ThemedText style={styles.emptyHint}>
          Content for {profile?.standardName ?? 'your standard'} is managed by your school&apos;s admin.
        </ThemedText>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <ThemedText type="title">Learn</ThemedText>
        <View style={styles.standardRow}>
          <ThemedText style={styles.subtitle}>
            Standard: {profile?.standardName ?? '—'}
          </ThemedText>
          <Card onPress={() => router.push('/choose-standard')} style={styles.changeCard}>
            <ThemedText type="link" style={{ color: tint }}>Change</ThemedText>
          </Card>
        </View>
      </View>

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
  header: {
    marginBottom: 12,
    gap: 4,
  },
  standardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  subtitle: {
    opacity: 0.7,
    flex: 1,
  },
  changeCard: {
    marginBottom: 0,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  row: {
    marginBottom: 10,
  },
  rowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  text: {
    flex: 1,
  },
  emptyHint: {
    textAlign: 'center',
    opacity: 0.7,
    paddingHorizontal: 24,
  },
});


