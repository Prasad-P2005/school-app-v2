import { router, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorView } from '@/components/ui/error-view';
import { Icon, type IconName } from '@/components/ui/icon';
import { Loading } from '@/components/ui/loading';
import { Screen } from '@/components/ui/screen';
import { SectionHeader } from '@/components/ui/section-header';
import { type Accent, Accents, Radius, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api } from '@/lib/api';
import { formatDuration } from '@/lib/format';
import type { ChapterDetail } from '@/lib/types';

const TOPIC_ACCENT = Accents[1]; // blue
const TEST_ACCENT = Accents[3]; // purple
const PRACTICE_ACCENT = Accents[2]; // yellow

export default function ChapterDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const fetcher = useCallback((signal: AbortSignal) => api.getChapterDetail(id, { signal }), [id]);
  const { data: chapter, loading, error, refreshing, refetch } = useApi<ChapterDetail>(fetcher, { enabled: !!id });

  if (loading) return <Loading label="Loading chapter…" />;
  if (error || !chapter) return <ErrorView message={error ?? 'Chapter unavailable.'} onRetry={() => refetch()} />;

  let animIndex = 0;

  return (
    <Screen onRefresh={() => refetch(true)} refreshing={refreshing}>
      <View style={styles.header}>
        <ThemedText type="title">{chapter.title}</ThemedText>
        {chapter.description ? <ThemedText style={styles.description}>{chapter.description}</ThemedText> : null}
      </View>

      <SectionHeader title={`Topics · ${chapter.topics.length}`} />
      {chapter.topics.length === 0 ? (
        <EmptyState icon="file-text" title="No topics yet" />
      ) : (
        chapter.topics.map((topic) => (
          <ItemRow
            key={topic.id}
            index={animIndex++}
            icon="file-text"
            accent={TOPIC_ACCENT}
            title={topic.title}
            meta={formatDuration(topic.estimatedDuration)}
            metaIcon="clock"
            onPress={() => router.push(`/topic/${topic.id}`)}
          />
        ))
      )}

      <SectionHeader title={`Tests · ${chapter.tests.length}`} />
      {chapter.tests.length === 0 ? (
        <EmptyState icon="list" title="No tests yet" />
      ) : (
        chapter.tests.map((test) => (
          <ItemRow
            key={test.id}
            index={animIndex++}
            icon="list"
            accent={TEST_ACCENT}
            title={test.title}
            meta="Quiz"
            metaIcon="pencil"
            onPress={() => router.push(`/test/${test.id}`)}
          />
        ))
      )}

      <SectionHeader title={`Practices · ${chapter.practices.length}`} />
      {chapter.practices.length === 0 ? (
        <EmptyState icon="bulb" title="No practices yet" />
      ) : (
        chapter.practices.map((practice) => (
          <ItemRow
            key={practice.id}
            index={animIndex++}
            icon="bulb"
            accent={PRACTICE_ACCENT}
            title={practice.title}
            onPress={() => router.push(`/practice/${practice.id}`)}
          />
        ))
      )}
    </Screen>
  );
}

interface ItemRowProps {
  index: number;
  icon: IconName;
  accent: Accent;
  title: string;
  meta?: string;
  metaIcon?: IconName;
  onPress: () => void;
}

function ItemRow({ index, icon, accent, title, meta, metaIcon, onPress }: ItemRowProps) {
  const iconColor = useThemeColor({}, 'icon');
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 10) * 45).springify().damping(18)}>
      <Card onPress={onPress} style={styles.itemCard} accessibilityLabel={title} accessibilityHint="Opens this item">
        <View style={styles.itemRow}>
          <View style={[styles.chip, { backgroundColor: accent.soft }]}>
            <Icon name={icon} size={22} color={accent.solid} strokeWidth={2} />
          </View>
          <View style={styles.itemText}>
            <ThemedText type="defaultSemiBold" numberOfLines={2}>
              {title}
            </ThemedText>
            {meta ? (
              <View style={styles.metaRow}>
                {metaIcon ? <Icon name={metaIcon} size={13} color={iconColor} strokeWidth={2.2} /> : null}
                <ThemedText type="small" style={styles.meta}>
                  {meta}
                </ThemedText>
              </View>
            ) : null}
          </View>
          <Icon name="chevron-right" size={20} color={iconColor} />
        </View>
      </Card>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: Spacing.sm, gap: Spacing.xs },
  description: { opacity: 0.7 },
  itemCard: { marginBottom: Spacing.sm },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  chip: {
    width: 46,
    height: 46,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemText: { flex: 1, gap: 3 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  meta: { opacity: 0.6 },
});
