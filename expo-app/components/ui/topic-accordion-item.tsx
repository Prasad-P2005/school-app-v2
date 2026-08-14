import { router } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Fonts, FontSizes, MIN_TOUCH_TARGET, Radius, Sizes, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api } from '@/lib/api';
import { formatDuration } from '@/lib/format';
import { resolveTopicVideo } from '@/lib/local-videos';
import type { TopicDetail, TopicSummary } from '@/lib/types';
import { Appear } from './appear';
import { Icon } from './icon';
import { PressableScale } from './pressable-scale';

interface TopicAccordionItemProps {
  topic: TopicSummary;
  /** Icon + status colour, typically the chapter's accent. */
  accent: string;
  /** Controlled by the parent so only one topic in a chapter is open. */
  expanded: boolean;
  onToggle: () => void;
  /** Top hairline, omitted for the first row (same as `ItemRow`). */
  divider?: string;
}

/**
 * One topic in the chapter screen's Topics accordion.
 *
 * Expanding a topic reveals actions for the views it actually has: Explanation
 * always, and Video only when the topic has a playable clip. The chapter
 * endpoint only carries summaries, so the detail is fetched lazily the first
 * time the row expands. The parent holds a single `expanded` id, which is what
 * enforces one-open-at-a-time.
 */
export function TopicAccordionItem({ topic, accent, expanded, onToggle, divider }: TopicAccordionItemProps) {
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const icon = useThemeColor({}, 'icon');
  const surface = useThemeColor({}, 'surface');

  const fetcher = useCallback(
    (signal: AbortSignal) => api.getTopicDetail(topic.id, { signal }),
    [topic.id],
  );
  const { data: detail } = useApi<TopicDetail>(fetcher, { enabled: expanded });

  const hasVideo = detail ? resolveTopicVideo(detail.videoUrl) != null : false;

  return (
    <View
      style={[
        styles.row,
        divider ? { borderTopColor: divider, borderTopWidth: Sizes.fieldBorder } : null,
      ]}>
      <PressableScale
        onPress={onToggle}
        scaleTo={0.98}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={topic.title}
        accessibilityHint="Shows lesson options"
        style={styles.header}>
        <View style={[styles.tile, { backgroundColor: surface }]}>
          <Icon name="file-text" size={18} color={accent} strokeWidth={2} />
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: text }]} numberOfLines={2}>
            {topic.title}
          </Text>
          <Text style={[styles.meta, { color: muted }]} numberOfLines={1}>
            {formatDuration(topic.estimatedDuration)}
          </Text>
        </View>
        <Icon
          name="chevron-down"
          size={18}
          color={icon}
          style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}
        />
      </PressableScale>

      {expanded ? (
        <Appear offset={0} style={styles.body}>
          <ActionRow
            icon="file-text"
            label="Explanation"
            accent={accent}
            onPress={() => router.push(`/topic/${topic.id}`)}
          />
          {hasVideo ? (
            <ActionRow
              icon="play"
              label="Video"
              accent={accent}
              onPress={() => router.push(`/topic/${topic.id}?tab=video`)}
            />
          ) : null}
        </Appear>
      ) : null}
    </View>
  );
}

interface ActionRowProps {
  icon: 'file-text' | 'play';
  label: string;
  accent: string;
  onPress: () => void;
}

/** One of the choices shown under an expanded topic. */
function ActionRow({ icon, label, accent, onPress }: ActionRowProps) {
  const text = useThemeColor({}, 'text');
  const surface = useThemeColor({}, 'surface');

  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.98}
      accessibilityRole="button"
      accessibilityLabel={`${label} for this topic`}
      style={styles.action}>
      <View style={[styles.actionTile, { backgroundColor: surface }]}>
        <Icon name={icon} size={16} color={accent} strokeWidth={2} />
      </View>
      <Text style={[styles.actionLabel, { color: text }]}>{label}</Text>
      <Icon name="chevron-right" size={16} color={accent} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  tile: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: FontSizes.small,
    lineHeight: 20,
    fontFamily: Fonts.semibold,
  },
  meta: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.regular,
  },
  body: {
    marginTop: Spacing.sm,
    gap: Spacing.xs,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    minHeight: MIN_TOUCH_TARGET,
  },
  actionTile: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    flex: 1,
    fontSize: FontSizes.small,
    fontFamily: Fonts.semibold,
  },
});
