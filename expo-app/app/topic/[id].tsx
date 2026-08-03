import { Image as ExpoImage } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RichContent } from '@/components/rich-content';
import { ErrorView } from '@/components/ui/error-view';
import { Icon } from '@/components/ui/icon';
import { Loading } from '@/components/ui/loading';
import { PlayButton } from '@/components/ui/play-button';
import { PressableScale } from '@/components/ui/pressable-scale';
import { UnitStar } from '@/components/ui/unit-card';
import { accentFor, Fonts, FontSizes, MIN_TOUCH_TARGET, Radius, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api } from '@/lib/api';
import { API_BASE_URL } from '@/lib/config';
import { formatDuration } from '@/lib/format';
import type { TopicDetail } from '@/lib/types';

interface TopicData {
  topic: TopicDetail;
  /** The chapter's position, shown on the star. Null if the lookup failed. */
  unit: number | null;
}

type TabKey = 'explanation' | 'video';

export default function TopicDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();

  const background = useThemeColor({}, 'background');
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const tint = useThemeColor({}, 'tint');
  const onTint = useThemeColor({}, 'onTint');
  const surface = useThemeColor({}, 'surface');
  const searchField = useThemeColor({}, 'searchField');
  const warning = useThemeColor({}, 'warning');

  const [tab, setTab] = useState<TabKey>('explanation');

  const fetcher = useCallback(
    async (signal: AbortSignal): Promise<TopicData> => {
      const topic = await api.getTopicDetail(id, { signal });
      // Best-effort: the star is decoration, and a topic still reads fine
      // without knowing which unit it belongs to.
      const chapter = await api.getChapterDetail(topic.chapterId, { signal }).catch(() => null);
      return { topic, unit: chapter?.order ?? null };
    },
    [id],
  );

  const { data, loading, error, refetch } = useApi<TopicData>(fetcher, { enabled: !!id });

  // Record the visit for the Continue-learning card and the analytics tab.
  // Deliberately fire-and-forget: this must never block the render or surface an
  // error to the student — a dropped view costs one cell in the activity heatmap
  // and nothing else. The server de-duplicates repeat views of the same topic
  // within a short window, so re-mounting this screen won't inflate the stats.
  useEffect(() => {
    if (!id) return;
    api.recordTopicView(id).catch(() => {});
  }, [id]);

  if (loading) return <Loading label="Loading topic…" />;
  if (error || !data) {
    return <ErrorView message={error ?? 'Topic unavailable.'} onRetry={() => refetch()} />;
  }

  const { topic, unit } = data;
  const resolveUrl = (url: string) => (url.startsWith('http') ? url : `${API_BASE_URL}${url}`);

  // Each topic takes its chapter's colour, so a unit reads as one colour across
  // every topic inside it.
  const accent = accentFor(topic.chapterId);
  const hasVideo = Boolean(topic.videoUrl);
  const showVideo = hasVideo && tab === 'video';
  const poster = topic.images[0] ? resolveUrl(topic.images[0].imageUrl) : null;

  return (
    <View style={[styles.root, { backgroundColor: background }]}>
      <StatusBar style="dark" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xxl }}>
        <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.back}>
            <Icon name="arrow-left" size={22} color={text} strokeWidth={2.2} />
          </Pressable>

          <Text style={[styles.title, { color: accent.solid }]} numberOfLines={2}>
            {topic.title}
          </Text>

          {unit ? <UnitStar number={unit} /> : <View style={styles.starSpacer} />}
        </View>

        {hasVideo ? (
          <View style={styles.tabs}>
            <TabPill
              label="Explanation"
              active={tab === 'explanation'}
              activeBg={tint}
              activeFg={onTint}
              idleBg={searchField}
              idleFg={text}
              onPress={() => setTab('explanation')}
            />
            <TabPill
              label="Watch video"
              active={tab === 'video'}
              activeBg={tint}
              activeFg={onTint}
              idleBg={searchField}
              idleFg={text}
              onPress={() => setTab('video')}
            />
          </View>
        ) : null}

        <View style={styles.body}>
          {showVideo ? (
            <>
              <PressableScale
                onPress={() => Linking.openURL(topic.videoUrl!)}
                scaleTo={0.98}
                accessibilityRole="button"
                accessibilityLabel={`Play the video for ${topic.title}`}
                style={[styles.player, { backgroundColor: surface }]}>
                {poster ? (
                  <ExpoImage source={{ uri: poster }} style={styles.poster} contentFit="cover" transition={200} />
                ) : null}
                <View style={styles.playOverlay} pointerEvents="none">
                  <PlayButton size={56} ring={accent.solid} />
                </View>
              </PressableScale>

              <Text style={[styles.videoTitle, { color: warning }]}>{topic.title}</Text>
              <Text style={[styles.videoBody, { color: text }]}>
                Watch this video and let&apos;s learn together.
              </Text>
              <View style={styles.durationRow}>
                <Icon name="clock" size={16} color={tint} strokeWidth={2} />
                <Text style={[styles.duration, { color: muted }]}>
                  Duration {formatDuration(topic.estimatedDuration)}
                </Text>
              </View>
            </>
          ) : (
            <>
              {/* Explanation supports Markdown + LaTeX, rendered in an inline WebView. */}
              <RichContent content={topic.explanation} />

              {topic.images.length > 0 ? (
                <View style={styles.images}>
                  {topic.images.map((image) => (
                    <View key={image.id} style={styles.imageWrap}>
                      <ExpoImage
                        source={{ uri: resolveUrl(image.imageUrl) }}
                        style={[styles.image, { backgroundColor: surface }]}
                        contentFit="cover"
                        transition={200}
                        accessibilityLabel={image.caption ?? 'Topic image'}
                      />
                      {image.caption ? (
                        <Text style={[styles.caption, { color: muted }]}>{image.caption}</Text>
                      ) : null}
                    </View>
                  ))}
                </View>
              ) : null}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

/** One pill in the Explanation / Watch video switch. */
function TabPill({
  label,
  active,
  activeBg,
  activeFg,
  idleBg,
  idleFg,
  onPress,
}: {
  label: string;
  active: boolean;
  activeBg: string;
  activeFg: string;
  idleBg: string;
  idleFg: string;
  onPress: () => void;
}) {
  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.97}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
      style={[styles.tab, { backgroundColor: active ? activeBg : idleBg }]}>
      <Text style={[styles.tabLabel, { color: active ? activeFg : idleFg }]}>{label}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  back: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -Spacing.md,
  },
  title: {
    flex: 1,
    fontSize: FontSizes.subtitle,
    lineHeight: 26,
    fontFamily: Fonts.bold,
    textAlign: 'center',
  },
  /** Keeps the title centred when there is no star to balance the back button. */
  starSpacer: {
    width: MIN_TOUCH_TARGET,
  },
  tabs: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  tab: {
    height: MIN_TOUCH_TARGET,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.sm,
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.semibold,
  },
  body: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  player: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  poster: {
    ...StyleSheet.absoluteFillObject,
  },
  playOverlay: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoTitle: {
    fontSize: FontSizes.body,
    fontFamily: Fonts.bold,
    marginTop: Spacing.sm,
  },
  videoBody: {
    fontSize: FontSizes.small,
    lineHeight: 22,
    fontFamily: Fonts.regular,
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  duration: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
  },
  images: {
    gap: Spacing.lg,
    marginTop: Spacing.md,
  },
  imageWrap: {
    gap: Spacing.xs,
  },
  image: {
    width: '100%',
    height: 220,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  caption: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
    textAlign: 'center',
  },
});
