import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Appear } from '@/components/ui/appear';
import { CollapsibleSection } from '@/components/ui/collapsible-section';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorView } from '@/components/ui/error-view';
import { Icon, type IconName } from '@/components/ui/icon';
import { Loading } from '@/components/ui/loading';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { TopicAccordionItem } from '@/components/ui/topic-accordion-item';
import { UnitStar } from '@/components/ui/unit-card';
import { accentFor, Fonts, FontSizes, Radius, Sizes, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api } from '@/lib/api';
import type { ChapterDetail } from '@/lib/types';

/** One unit's contents: its topics, then its tests and practices. */
export default function ChapterDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const border = useThemeColor({}, 'border');

  // Only one topic may be expanded at a time; the id is the single source of
  // truth so expanding another collapses the previous one automatically.
  const [expandedTopicId, setExpandedTopicId] = useState<string | null>(null);

  const fetcher = useCallback((signal: AbortSignal) => api.getChapterDetail(id, { signal }), [id]);
  const { data: chapter, loading, error, refreshing, refetch } = useApi<ChapterDetail>(fetcher, {
    enabled: !!id,
  });

  if (loading) return <Loading label="Loading unit…" />;
  if (error || !chapter) {
    return <ErrorView message={error ?? 'Unit unavailable.'} onRetry={() => refetch()} />;
  }

  const accent = accentFor(chapter.id);
  let animIndex = 0;

  return (
    <Screen bleed refreshing={refreshing} onRefresh={() => refetch(true)}>
      <ScreenHeader
        title={chapter.title}
        titleColor={accent.solid}
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
        trailing={<UnitStar number={chapter.order} />}
      />

      <View style={styles.body}>
        {chapter.description ? (
          <Text style={[styles.description, { color: muted }]}>{chapter.description}</Text>
        ) : null}

        <CollapsibleSection title="Topics" subtitle={`${chapter.topics.length} in this unit`} flush>
          {chapter.topics.length === 0 ? (
            <EmptyState icon="file-text" title="No topics yet" />
          ) : (
            chapter.topics.map((topic, index) => (
              <TopicAccordionItem
                key={topic.id}
                topic={topic}
                accent={accent.solid}
                expanded={expandedTopicId === topic.id}
                onToggle={() =>
                  setExpandedTopicId((current) => (current === topic.id ? null : topic.id))
                }
                divider={index === 0 ? undefined : border}
              />
            ))
          )}
        </CollapsibleSection>

        {chapter.tests.length > 0 ? (
          <CollapsibleSection title="Tests" subtitle="Check what you remember" flush>
            {chapter.tests.map((test, index) => (
              <ItemRow
                key={test.id}
                index={animIndex++}
                icon="list"
                color={accent.solid}
                title={test.title}
                meta="Quiz"
                divider={index === 0 ? undefined : border}
                onPress={() => router.push(`/test/${test.id}`)}
              />
            ))}
          </CollapsibleSection>
        ) : null}

        {chapter.practices.length > 0 ? (
          <CollapsibleSection title="Practice" subtitle="Try it yourself" flush>
            {chapter.practices.map((practice, index) => (
              <ItemRow
                key={practice.id}
                index={animIndex++}
                icon="bulb"
                color={accent.solid}
                title={practice.title}
                divider={index === 0 ? undefined : border}
                onPress={() => router.push(`/practice/${practice.id}`)}
              />
            ))}
          </CollapsibleSection>
        ) : null}

        {chapter.topics.length === 0 && chapter.tests.length === 0 && chapter.practices.length === 0 ? (
          <Text style={[styles.description, { color: text }]}>
            This unit has no content yet.
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}

interface ItemRowProps {
  index: number;
  icon: IconName;
  color: string;
  title: string;
  meta?: string;
  divider?: string;
  onPress: () => void;
}

/** A tappable row inside a panel: glyph tile, title, optional meta, chevron. */
function ItemRow({ index, icon, color, title, meta, divider, onPress }: ItemRowProps) {
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const iconColor = useThemeColor({}, 'icon');
  const surface = useThemeColor({}, 'surface');

  return (
    <Appear delay={Math.min(index, 10) * 45}>
      <PressableScale
        onPress={onPress}
        scaleTo={0.98}
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityHint="Opens this item"
        style={[
          styles.row,
          divider ? { borderTopColor: divider, borderTopWidth: Sizes.fieldBorder } : null,
        ]}>
        <View style={[styles.tile, { backgroundColor: surface }]}>
          <Icon name={icon} size={18} color={color} strokeWidth={2} />
        </View>
        <View style={styles.rowText}>
          <Text style={[styles.rowTitle, { color: text }]} numberOfLines={2}>
            {title}
          </Text>
          {meta ? (
            <Text style={[styles.rowMeta, { color: muted }]} numberOfLines={1}>
              {meta}
            </Text>
          ) : null}
        </View>
        <Icon name="chevron-right" size={18} color={iconColor} />
      </PressableScale>
    </Appear>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    gap: Spacing.lg,
  },
  description: {
    fontSize: FontSizes.small,
    lineHeight: 22,
    fontFamily: Fonts.regular,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  tile: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: FontSizes.small,
    lineHeight: 20,
    fontFamily: Fonts.semibold,
  },
  rowMeta: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.regular,
  },
});
