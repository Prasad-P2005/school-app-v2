import { Image as ExpoImage } from 'expo-image';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RichContent } from '@/components/rich-content';
import { ErrorView } from '@/components/ui/error-view';
import { Icon, type IconName } from '@/components/ui/icon';
import { Loading } from '@/components/ui/loading';
import { PressableScale } from '@/components/ui/pressable-scale';
import { UnitStar } from '@/components/ui/unit-card';
import { accentFor, Fonts, FontSizes, MIN_TOUCH_TARGET, Radius, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { loadDoneActivities, saveDoneActivities } from '@/lib/activity-progress';
import { api } from '@/lib/api';
import { API_BASE_URL } from '@/lib/config';
import { formatDuration } from '@/lib/format';
import { resolveTopicVideo, type TopicVideo } from '@/lib/local-videos';
import type { TopicActivity, TopicDetail } from '@/lib/types';

interface TopicData {
  topic: TopicDetail;
  /** The chapter's position, shown on the star. Null if the lookup failed. */
  unit: number | null;
}

type TabKey = 'explanation' | 'video';

/** The topic preview exactly as a student sees it, with an Edit action. */
export default function TopicDetailScreen() {
  const { id, tab } = useLocalSearchParams<{ id: string; tab?: string }>();
  const insets = useSafeAreaInsets();

  const background = useThemeColor({}, 'background');
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const tint = useThemeColor({}, 'tint');
  const onTint = useThemeColor({}, 'onTint');
  const surface = useThemeColor({}, 'surface');
  const searchField = useThemeColor({}, 'searchField');
  const warning = useThemeColor({}, 'warning');

  const [tabKey, setTabKey] = useState<TabKey>(tab === 'video' ? 'video' : 'explanation');

  const fetcher = useCallback(
    async (signal: AbortSignal): Promise<TopicData> => {
      const topic = await api.getAdminTopicDetail(id, { signal });
      // Best-effort: the star is decoration, and a topic still reads fine
      // without knowing which unit it belongs to.
      const chapter = await api.getAdminChapterDetail(topic.chapterId, { signal }).catch(() => null);
      return { topic, unit: chapter?.order ?? null };
    },
    [id],
  );

  const { data, loading, error, refetch } = useApi<TopicData>(fetcher, { enabled: !!id });

  // Returning from the editor must show the saved topic, not the cached one.
  useFocusEffect(useCallback(() => { refetch(); }, [refetch]));

  if (loading) return <Loading label="Loading topic…" />;
  if (error || !data) {
    return <ErrorView message={error ?? 'Topic unavailable.'} onRetry={() => refetch()} />;
  }

  const { topic, unit } = data;
  const resolveUrl = (url: string) => (url.startsWith('http') ? url : `${API_BASE_URL}${url}`);

  // Each topic takes its chapter's colour, so a unit reads as one colour across
  // every topic inside it.
  const accent = accentFor(topic.chapterId);

  const video = resolveTopicVideo(topic.videoUrl);
  const activities = topic.activities ?? [];

  // Activities close the lesson rather than being somewhere else to go, so they
  // sit under the explanation instead of behind their own pill. That leaves the
  // video as the only alternative view, and a topic without one gets no switch
  // at all — a chooser with a single choice is noise.
  const tabs: { key: TabKey; label: string }[] = [
    { key: 'explanation', label: 'Explanation' },
    ...(video ? [{ key: 'video' as const, label: 'Watch video' }] : []),
  ];
  // Guards against a stale selection: tapping through to a topic with no video
  // while 'video' is still selected must not render an empty page.
  const active: TabKey = tabs.some((t) => t.key === tabKey) ? tabKey : 'explanation';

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
          <Pressable
            onPress={() => router.push(`/edit-topic?id=${topic.id}`)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Edit topic"
            style={styles.edit}>
            <Icon name="pencil" size={18} color={text} strokeWidth={2.2} />
          </Pressable>
        </View>

        {tabs.length > 1 ? (
          <View style={styles.tabs}>
            {tabs.map((item) => (
              <TabPill
                key={item.key}
                label={item.label}
                active={active === item.key}
                activeBg={tint}
                activeFg={onTint}
                idleBg={searchField}
                idleFg={text}
                onPress={() => setTabKey(item.key)}
              />
            ))}
          </View>
        ) : null}

        <View style={styles.body}>
          {active === 'video' && video ? (
            <>
              <TopicVideoPlayer video={video} background={surface} />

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

              {activities.length > 0 ? (
                <ActivityChecklist topicId={topic.id} activities={activities} accent={accent.solid} />
              ) : null}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

/**
 * Plays the topic's clip inline with the platform's own controls.
 *
 * Its own component so `useVideoPlayer` runs only when there is something to
 * play — the screen returns early while loading, so the hook can't live up
 * there, and creating a player for every topic would be wasteful anyway.
 */
function TopicVideoPlayer({ video, background }: { video: TopicVideo; background: string }) {
  const player = useVideoPlayer(video.source, (instance) => {
    instance.loop = false;
  });

  return (
    <VideoView
      player={player}
      style={[styles.player, { backgroundColor: background }]}
      contentFit="contain"
      nativeControls
      allowsFullscreen
      allowsPictureInPicture={false}
    />
  );
}

/**
 * Which emoji fronts an activity, chosen from the verb it opens with — the
 * textbook writes every step as an instruction ("Listen and sing.", "Circle the
 * correct letter."), so the first word is a reliable signal. Emoji rather than
 * the app's line icons because six-year-olds read the picture before the word,
 * and the system emoji font carries the colour and character a stroke glyph
 * can't. Falls back to a star, which reads as "have a go" rather than
 * pretending to be specific.
 */
const ACTIVITY_GLYPHS: { match: RegExp; emoji: string; verb: string }[] = [
  { match: /^listen/i, emoji: '👂', verb: 'Listen' },
  { match: /^sing/i, emoji: '🎤', verb: 'Sing' },
  { match: /^(say|tell|introduce|repeat)/i, emoji: '🗣️', verb: 'Say' },
  { match: /^(look|circle|find)/i, emoji: '👀', verb: 'Look' },
  { match: /^read/i, emoji: '📖', verb: 'Read' },
  { match: /^draw/i, emoji: '🎨', verb: 'Draw' },
  { match: /^(write|complete|fill|trace|break)/i, emoji: '✏️', verb: 'Write' },
];

/** Shown on a step the student has ticked off. */
const DONE_EMOJI = '✅';

function activityGlyph(activityText: string): { emoji: string; verb: string } {
  const hit = ACTIVITY_GLYPHS.find((entry) => entry.match.test(activityText.trim()));
  return hit ? { emoji: hit.emoji, verb: hit.verb } : { emoji: '⭐', verb: 'Do' };
}

/**
 * The topic's activity list: a "what we will learn" summary card, then the steps
 * as tappable cards.
 *
 * The summary line and the glyphs are derived from the activity text rather than
 * stored, because an activity carries only its instruction. Per-step artwork and
 * a written call-to-action — the illustrations in the mockup — would need those
 * as real columns on `activities`.
 *
 * Ticks are stored on the device (see `lib/activity-progress.ts`) and written on
 * every tap, so a child who closes the app mid-list loses nothing.
 */
function ActivityChecklist({
  topicId,
  activities,
  accent,
}: {
  topicId: string;
  activities: TopicActivity[];
  accent: string;
}) {
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const tint = useThemeColor({}, 'tint');
  const card = useThemeColor({}, 'card');
  const mint = useThemeColor({}, 'mint');
  const mintEdge = useThemeColor({}, 'mintEdge');
  const pink = useThemeColor({}, 'activityAccent');
  const learnWash = useThemeColor({}, 'learnWash');
  const learnEdge = useThemeColor({}, 'learnEdge');

  const [done, setDone] = useState<Set<string>>(() => loadDoneActivities(topicId));

  // A different topic is a different list — re-read rather than carrying the
  // previous topic's ticks across.
  useEffect(() => setDone(loadDoneActivities(topicId)), [topicId]);

  const toggle = (activityId: string) => {
    setDone((previous) => {
      const next = new Set(previous);
      if (next.has(activityId)) next.delete(activityId);
      else next.add(activityId);
      saveDoneActivities(topicId, next);
      return next;
    });
  };

  const completed = activities.filter((activity) => done.has(activity.id)).length;

  // Distinct opening verbs, in the order they appear — the summary promises only
  // what the steps below actually ask for.
  const verbs = [...new Map(activities.map((a) => [activityGlyph(a.text).verb, activityGlyph(a.text)])).values()].slice(
    0,
    3,
  );
  const verbSentence = verbs.map((v) => v.verb.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1');

  return (
    <View style={styles.checklist}>
      <View style={[styles.learnCard, { backgroundColor: learnWash, borderColor: learnEdge }]}>
        <Text style={[styles.learnTitle, { color: tint }]}>What We Will Learn?</Text>
        <Text style={[styles.learnBody, { color: muted }]}>
          We will {verbSentence} together.
        </Text>

        <View style={styles.verbRow}>
          {verbs.map((verb) => (
            <View key={verb.verb} style={styles.verb}>
              <View style={[styles.verbIcon, { backgroundColor: card }]}>
                <Text style={styles.verbEmoji}>{verb.emoji}</Text>
              </View>
              <Text style={[styles.verbLabel, { color: text }]}>{verb.verb}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.actionsHeader}>
        <Text style={[styles.actionsTitle, { color: pink }]}>Let&apos;s do the actions!</Text>
        <Text style={[styles.checklistCount, { color: muted }]}>
          {completed} of {activities.length} done
        </Text>
      </View>

      <View style={[styles.actionsPanel, { backgroundColor: mint, borderColor: mintEdge }]}>
        {activities.map((activity) => {
          const checked = done.has(activity.id);
          const glyph = activityGlyph(activity.text);
          return (
            <PressableScale
              key={activity.id}
              onPress={() => toggle(activity.id)}
              scaleTo={0.99}
              accessibilityRole="checkbox"
              accessibilityState={{ checked }}
              accessibilityLabel={activity.text}
              style={[styles.activityRow, { backgroundColor: card, borderColor: checked ? accent : mintEdge }]}>
              <View style={[styles.activityIcon, { backgroundColor: learnWash }]}>
                <Text style={styles.activityEmoji}>{checked ? DONE_EMOJI : glyph.emoji}</Text>
              </View>

              <View style={styles.activityTextWrap}>
                <Text
                  style={[
                    styles.activityText,
                    { color: checked ? muted : text },
                    checked ? styles.activityTextDone : null,
                  ]}>
                  {activity.text}
                </Text>
                <Text style={[styles.activityAction, { color: checked ? accent : pink }]}>
                  {checked ? 'Done!' : `Let's ${glyph.verb.toLowerCase()} together.`}
                </Text>
              </View>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

/** One pill in the Explanation / Watch video / Activities switch. */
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
  edit: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -Spacing.md,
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
  checklist: {
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  learnCard: {
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: Spacing.sm,
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
  },
  learnTitle: {
    fontSize: FontSizes.body,
    fontFamily: Fonts.bold,
  },
  learnBody: {
    fontSize: FontSizes.small,
    lineHeight: 20,
    fontFamily: Fonts.regular,
  },
  verbRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.lg,
    marginTop: Spacing.xs,
  },
  verb: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  verbIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  // Emoji deliberately carry no fontFamily: Poppins has no emoji coverage, so
  // naming it would push the glyph through a fallback and lose the colour form.
  verbEmoji: {
    fontSize: 18,
    lineHeight: 24,
  },
  verbLabel: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.semibold,
  },
  actionsHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  actionsTitle: {
    fontSize: FontSizes.body,
    fontFamily: Fonts.bold,
  },
  checklistCount: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.semibold,
  },
  actionsPanel: {
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: Spacing.sm,
    overflow: 'hidden',
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    minHeight: MIN_TOUCH_TARGET,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.sm,
    borderWidth: 1,
    overflow: 'hidden',
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  activityEmoji: {
    fontSize: 20,
    lineHeight: 26,
  },
  activityTextWrap: {
    flex: 1,
    gap: 2,
  },
  activityText: {
    fontSize: FontSizes.small,
    lineHeight: 20,
    fontFamily: Fonts.regular,
  },
  activityAction: {
    fontSize: FontSizes.caption,
    lineHeight: 18,
    fontFamily: Fonts.semibold,
  },
  activityTextDone: {
    textDecorationLine: 'line-through',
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
