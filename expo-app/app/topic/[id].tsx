import * as Haptics from 'expo-haptics';
import { Image as ExpoImage } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LanguageToggle } from '@/components/lesson/language-toggle';
import { LessonStepView } from '@/components/lesson/lesson-step';
import { RichContent } from '@/components/rich-content';
import { Appear } from '@/components/ui/appear';
import { Button } from '@/components/ui/button';
import { ErrorView } from '@/components/ui/error-view';
import { Icon } from '@/components/ui/icon';
import { Loading } from '@/components/ui/loading';
import { SpeakButton } from '@/components/ui/speak-button';
import { TopicVideoPlayer } from '@/components/ui/topic-video-player';
import { UnitStar } from '@/components/ui/unit-card';
import { accentAt, accentFor, Fonts, FontSizes, MIN_TOUCH_TARGET, Radius, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { loadDoneActivities, saveDoneActivities } from '@/lib/activity-progress';
import { api } from '@/lib/api';
import { API_BASE_URL } from '@/lib/config';
import { formatDuration } from '@/lib/format';
import { useLessonLanguage } from '@/lib/lesson-language';
import { resolveTopicVideo } from '@/lib/local-videos';
import { splitIntoPages } from '@/lib/markdown-text';
import type { LessonStep, TopicActivity, TopicDetail } from '@/lib/types';

interface TopicData {
  topic: TopicDetail;
  /** The chapter's position, shown on the star. Null if the lookup failed. */
  unit: number | null;
}

/**
 * A lesson is one straight run of pages: the video first if there is one, then
 * the explanation a section at a time, then one action per page.
 *
 * Actions used to be a checklist stacked under the last page, wrapped in a
 * summary card, a counter and a done/current/waiting dimming rule. That was
 * four things to read before the child knew what to do. One action on its own
 * page needs no explaining: here is the thing, here is the button.
 */
type Page =
  | { kind: 'video' }
  | { kind: 'text'; markdown: string; lastText: boolean }
  | { kind: 'step'; step: LessonStep }
  | { kind: 'action'; activity: TopicActivity };

export default function TopicDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();

  const background = useThemeColor({}, 'background');
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const tint = useThemeColor({}, 'tint');
  const surface = useThemeColor({}, 'surface');
  const card = useThemeColor({}, 'card');
  const warning = useThemeColor({}, 'warning');
  const border = useThemeColor({}, 'border');
  const learnWash = useThemeColor({}, 'learnWash');
  const learnEdge = useThemeColor({}, 'learnEdge');

  const [pageIndex, setPageIndex] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const [done, setDone] = useState<Set<string>>(() => new Set());
  // Whether the current step page has been done — touched every object, found
  // the right answer. Gates the Next button; see the `waiting` computation below.
  const [stepResolved, setStepResolved] = useState(false);
  const scroller = useRef<ScrollView>(null);
  const { language, setLanguage } = useLessonLanguage();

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
  // and nothing else.
  useEffect(() => {
    if (!id) return;
    api.recordTopicView(id).catch(() => {});
  }, [id]);

  // Ticks live on the device. A different topic is a different list, so re-read
  // rather than carrying the previous topic's ticks across.
  useEffect(() => {
    if (id) setDone(loadDoneActivities(id));
  }, [id]);

  const pages = useMemo<Page[]>(() => {
    if (!data) return [];
    const list: Page[] = [];
    if (resolveTopicVideo(data.topic.videoUrl)) list.push({ kind: 'video' });

    const steps = data.topic.steps ?? [];
    if (steps.length > 0) {
      // A topic with steps plays the steps. Its explanation is not paged: the
      // steps ARE the lesson for a child who cannot read it. The column stays for
      // reference and for the day the steps are removed. Spec §8.1.
      for (const step of steps) list.push({ kind: 'step', step });
    } else {
      const chunks = splitIntoPages(data.topic.explanation);
      chunks.forEach((markdown, index) =>
        list.push({ kind: 'text', markdown, lastText: index === chunks.length - 1 }),
      );
    }

    for (const activity of data.topic.activities ?? []) list.push({ kind: 'action', activity });
    return list;
  }, [data]);

  // A new topic starts at its first page, or the previous lesson's position
  // leaks across when the route param changes without a remount. The gate
  // resets in the same effect so both updates land in one batch.
  useEffect(() => {
    setPageIndex(0);
    setStepResolved(false);
  }, [id]);

  // Turning a page must return to the top, or the child lands mid-way down the
  // next one having scrolled to reach the button.
  useEffect(() => {
    scroller.current?.scrollTo({ y: 0, animated: true });
  }, [pageIndex]);

  if (loading) return <Loading label="Loading topic…" />;
  if (error || !data) {
    return <ErrorView message={error ?? 'Topic unavailable.'} onRetry={() => refetch()} />;
  }

  const { topic, unit } = data;
  const resolveUrl = (url: string) => (url.startsWith('http') ? url : `${API_BASE_URL}${url}`);

  // Each topic takes its chapter's colour, so a unit reads as one colour across
  // every topic inside it. Keyed on the unit's order — the same key the subject
  // list and the chapter path use — and only falling back to the id hash when
  // the chapter lookup failed, so a lesson always has a colour.
  const accent = unit ? accentAt(unit - 1) : accentFor(topic.chapterId);
  const video = resolveTopicVideo(topic.videoUrl);
  // The language toggle only makes sense where there is bilingual step content
  // to switch — a markdown-only topic has nothing for it to change.
  const hasSteps = topic.steps.length > 0;

  const page = pages[pageIndex];
  const onLastPage = pageIndex >= pages.length - 1;

  // Resetting the gate here — rather than in an effect keyed on `pageIndex` —
  // matters. `Appear key={pageIndex}` remounts the step in the same commit as
  // the page change, and React flushes a child's passive effects before its
  // parent's: a step that resolves on mount (an empty `tap`, an unanswerable
  // `quiz`) would call `onResolvedChange(true)` first, then have a
  // `[pageIndex]` effect stomp it back to `false` with no second call ever
  // coming. Resetting synchronously alongside `setPageIndex` — batched into
  // the same commit — means the child mounts into an already-gated page and
  // its own mount effect gets the last word.
  const goBack = () => {
    setStepResolved(false);
    setPageIndex((current) => Math.max(current - 1, 0));
  };

  /** What the speaker button reads on this page. */
  const speakText =
    page?.kind === 'text'
      ? page.markdown
      : page?.kind === 'action'
        ? page.activity.text
        : page?.kind === 'step'
          ? language === 'mr'
            ? (page.step.promptMr ?? page.step.promptEn)
            : page.step.promptEn
          : topic.title;

  const markDone = (activityId: string) => {
    setDone((previous) => {
      const next = new Set(previous);
      next.add(activityId);
      saveDoneActivities(topic.id, next);
      return next;
    });
  };

  /**
   * Records the lesson as finished, then returns to the chapter path so it can
   * move its "next" node forward.
   *
   * The write is awaited rather than fired and forgotten, because the path
   * re-reads progress the moment it regains focus and would otherwise race it.
   * A failure is swallowed on purpose: a six-year-old must never be trapped on
   * the last page by a network error, and the server ignores a repeat, so the
   * next visit simply records it again.
   */
  const finish = async () => {
    setFinishing(true);
    try {
      await api.completeTopic(topic.id);
    } catch {
      // Deliberately silent — see above.
    }
    setFinishing(false);
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  };

  const advance = async () => {
    if (page?.kind === 'action') {
      markDone(page.activity.id);
      // The one moment a lesson answers back, so it answers physically too.
      // Ignored on a device with no haptic engine.
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    if (onLastPage) await finish();
    else {
      // See `goBack` above for why this resets here rather than in a
      // `[pageIndex]` effect.
      setStepResolved(false);
      setPageIndex((current) => Math.min(current + 1, pages.length - 1));
    }
  };

  const primaryLabel = onLastPage ? 'I finished!' : page?.kind === 'action' ? 'I did it!' : 'Next';

  // A step holds the way forward until the child has done it: touched every
  // apple, found the right answer. `intro` never holds. Back is never held —
  // a child must always be able to leave.
  const waiting = page?.kind === 'step' && page.step.kind !== 'intro' && !stepResolved;

  return (
    <View style={[styles.root, { backgroundColor: background }]}>
      <StatusBar style="dark" />

      <ScrollView
        ref={scroller}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}>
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

        {/* Keyed on the page, so every turn remounts and replays the entrance —
            the lesson slides forward instead of swapping in place. */}
        <Appear key={pageIndex} offset={18} style={styles.body}>
          {page?.kind === 'video' && video ? (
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
          ) : null}

          {page?.kind === 'text' ? (
            <>
              {/* Explanation supports Markdown + LaTeX, rendered in an inline WebView.
                  One section at a time: the renderer is unchanged, only how much it
                  is handed. */}
              <RichContent content={page.markdown} />

              {/* Images belong with the end of the reading, not repeated under
                  every section. */}
              {page.lastText && topic.images.length > 0 ? (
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
          ) : null}

          {page?.kind === 'action' ? (
            <ActionCard
              activity={page.activity}
              accent={accent.solid}
              cardColor={card}
              wash={learnWash}
              edge={learnEdge}
              textColor={text}
              mutedColor={muted}
              alreadyDone={done.has(page.activity.id)}
            />
          ) : null}

          {page?.kind === 'step' ? (
            <LessonStepView
              step={page.step}
              accent={accent}
              language={language}
              onResolvedChange={setStepResolved}
            />
          ) : null}
        </Appear>
      </ScrollView>

      {/* Fixed footer. The way forward never scrolls away, and the speaker sits
          beside it so a child who cannot read the page can always reach it. */}
      <View
        style={[
          styles.footer,
          {
            backgroundColor: background,
            borderTopColor: border,
            paddingBottom: insets.bottom + Spacing.md,
          },
        ]}>
        {pages.length > 1 ? (
          <View
            style={styles.dots}
            accessibilityRole="progressbar"
            accessibilityLabel={`Page ${pageIndex + 1} of ${pages.length}`}>
            {pages.map((_, index) => (
              <PageDot
                key={index}
                active={index === pageIndex}
                activeColor={accent.solid}
                idleColor={border}
              />
            ))}
          </View>
        ) : null}

        {/* Only a lesson that actually has steps has anything bilingual to
            switch — an inert toggle on a markdown-only topic is worse than none. */}
        {hasSteps ? <LanguageToggle language={language} accent={accent} onChange={setLanguage} /> : null}

        <View style={styles.footerRow}>
          <SpeakButton
            text={speakText}
            accent={accent.solid}
            language={language}
            describes={page?.kind === 'action' ? 'this action' : page?.kind === 'step' ? 'this step' : 'this page'}
          />

          {pageIndex > 0 ? (
            <Button
              title="Back"
              variant="secondary"
              onPress={goBack}
              accessibilityLabel={`Back to page ${pageIndex} of ${pages.length}`}
            />
          ) : null}

          <Button
            title={primaryLabel}
            onPress={advance}
            loading={finishing}
            disabled={waiting}
            style={styles.footerPrimary}
            accessibilityLabel={
              onLastPage ? 'I finished this lesson' : `${primaryLabel}, page ${pageIndex + 2} of ${pages.length}`
            }
          />
        </View>
      </View>
    </View>
  );
}

/**
 * One action, alone on its page: a big picture and the instruction. Nothing to
 * choose, nothing to scan — the footer's button is the only thing to press.
 */
function ActionCard({
  activity,
  accent,
  cardColor,
  wash,
  edge,
  textColor,
  mutedColor,
  alreadyDone,
}: {
  activity: TopicActivity;
  accent: string;
  cardColor: string;
  wash: string;
  edge: string;
  textColor: string;
  mutedColor: string;
  alreadyDone: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const glyph = activityGlyph(activity.text);
  const pop = useSharedValue(reduceMotion ? 1 : 0.6);
  const loop = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      pop.value = 1;
      return;
    }
    // Lands a beat after the page slides in, so the picture arrives rather than
    // being already there.
    pop.value = withDelay(120, withSpring(1, { damping: 9, stiffness: 140 }));
  }, [pop, reduceMotion]);

  useEffect(() => {
    // A finished step stops moving — the tick is the message now, and a bouncing
    // ✅ would read as "still to do".
    if (reduceMotion || alreadyDone) {
      loop.value = 0;
      return;
    }
    loop.value = withDelay(
      520,
      withRepeat(withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.quad) }), -1, true),
    );
  }, [alreadyDone, loop, reduceMotion]);

  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  const motionStyle = useAnimatedStyle(() => {
    switch (glyph.motion) {
      case 'bounce':
        return { transform: [{ translateY: -9 * loop.value }] };
      case 'spin':
        return { transform: [{ rotate: `${loop.value * 16}deg` }] };
      case 'nudge':
        return { transform: [{ translateX: 7 * loop.value }] };
      default:
        return { transform: [{ scale: 1 + loop.value * 0.07 }] };
    }
  });

  return (
    <View style={[styles.actionCard, { backgroundColor: cardColor, borderColor: edge }]}>
      <Animated.View style={[styles.actionGlyph, { backgroundColor: wash }, popStyle]}>
        <Animated.Text style={[styles.actionEmoji, motionStyle]}>
          {alreadyDone ? DONE_EMOJI : glyph.emoji}
        </Animated.Text>
      </Animated.View>

      <Text style={[styles.actionText, { color: textColor }]}>{activity.text}</Text>

      {alreadyDone ? (
        <Text style={[styles.actionDone, { color: accent }]}>You did this one already.</Text>
      ) : (
        <Text style={[styles.actionHint, { color: mutedColor }]}>Do it, then tap the button.</Text>
      )}
    </View>
  );
}

/** One page dot. Widens into a pill when it is the page you are on. */
function PageDot({
  active,
  activeColor,
  idleColor,
}: {
  active: boolean;
  activeColor: string;
  idleColor: string;
}) {
  const reduceMotion = useReducedMotion();
  const grow = useSharedValue(active ? 1 : 0);

  useEffect(() => {
    const target = active ? 1 : 0;
    grow.value = reduceMotion
      ? target
      : withTiming(target, { duration: 260, easing: Easing.out(Easing.cubic) });
  }, [active, grow, reduceMotion]);

  const style = useAnimatedStyle(() => ({
    width: 8 + grow.value * 16,
    opacity: 0.45 + grow.value * 0.55,
  }));

  return (
    <Animated.View
      style={[styles.dot, { backgroundColor: active ? activeColor : idleColor }, style]}
    />
  );
}

/**
 * Which emoji fronts an action, chosen from the verb it opens with — the
 * textbook writes every step as an instruction ("Listen and sing.", "Circle the
 * correct letter."), so the first word is a reliable signal. Emoji rather than
 * the app's line icons because six-year-olds read the picture before the word,
 * and the system emoji font carries the colour and character a stroke glyph
 * can't. Falls back to a star, which reads as "have a go" rather than
 * pretending to be specific.
 */
/**
 * How the picture moves while the child reads the step.
 *
 * Deliberately tiny — a few pixels or a few degrees, once every second and a
 * half. The motion is there to hint at the verb ("jump" hops, "turn" turns), not
 * to entertain: a big loop beside the instruction competes with it for attention,
 * which is the opposite of what a six-year-old needs here.
 */
type Motion = 'bounce' | 'spin' | 'nudge' | 'pulse';

interface Glyph {
  match: RegExp;
  emoji: string;
  verb: string;
  motion: Motion;
}

/**
 * One picture per verb, and no two actions in a lesson should wear the same one.
 * A child picks the step out by its picture before reading a word of it, so
 * "clap" and "stamp" sharing a glyph makes them the same step at a glance.
 */
const ACTIVITY_GLYPHS: Glyph[] = [
  // Voice and ears
  { match: /\blisten/, emoji: '👂', verb: 'Listen', motion: 'pulse' },
  { match: /\bsing/, emoji: '🎤', verb: 'Sing', motion: 'pulse' },
  { match: /\bsay/, emoji: '🗣️', verb: 'Say', motion: 'pulse' },
  { match: /\btell/, emoji: '💬', verb: 'Tell', motion: 'pulse' },
  { match: /\bintroduce/, emoji: '🙋', verb: 'Introduce', motion: 'pulse' },
  { match: /\bact\b/, emoji: '🎭', verb: 'Act', motion: 'pulse' },

  // Eyes and hands on the page
  { match: /\bread/, emoji: '📖', verb: 'Read', motion: 'pulse' },
  { match: /\blook|\bfind/, emoji: '👀', verb: 'Look', motion: 'nudge' },
  { match: /\bcircle/, emoji: '⭕', verb: 'Circle', motion: 'nudge' },
  { match: /\btrace/, emoji: '🖊️', verb: 'Trace', motion: 'nudge' },
  { match: /\bwrite/, emoji: '✏️', verb: 'Write', motion: 'nudge' },
  // Splitting a word into its sounds — "man" into "m — an" — is its own idea,
  // and pairing it with the pencil made two different steps look identical.
  { match: /\bbreak/, emoji: '✂️', verb: 'Break up', motion: 'nudge' },
  { match: /\bfill|\bcomplete/, emoji: '📝', verb: 'Fill in', motion: 'nudge' },
  { match: /\bdraw/, emoji: '🎨', verb: 'Draw', motion: 'nudge' },
  { match: /\bcolour|\bcolor|\bpaint/, emoji: '🖍️', verb: 'Colour', motion: 'nudge' },
  { match: /\bpoint/, emoji: '👉', verb: 'Point', motion: 'nudge' },
  { match: /\btouch/, emoji: '✋', verb: 'Touch', motion: 'nudge' },
  { match: /\bcount/, emoji: '🔢', verb: 'Count', motion: 'pulse' },
  // Pairing and grouping are different jobs to a six-year-old — one finds the
  // partner, the other builds heaps — and a topic that asks for both was showing
  // the same picture twice.
  { match: /\bmatch/, emoji: '🧩', verb: 'Match', motion: 'pulse' },
  { match: /\bsort|\bgroup/, emoji: '🧺', verb: 'Sort', motion: 'pulse' },

  // Whole body. A Class 1 lesson asks a child to move as often as it asks them
  // to read, so each movement keeps its own picture.
  { match: /\bclap/, emoji: '👏', verb: 'Clap', motion: 'bounce' },
  { match: /\bjump/, emoji: '🦘', verb: 'Jump', motion: 'bounce' },
  { match: /\bhop/, emoji: '🐰', verb: 'Hop', motion: 'bounce' },
  { match: /\bskip/, emoji: '🤸', verb: 'Skip', motion: 'bounce' },
  { match: /\brun/, emoji: '🏃', verb: 'Run', motion: 'bounce' },
  { match: /\bwalk/, emoji: '🚶', verb: 'Walk', motion: 'bounce' },
  { match: /\bstamp/, emoji: '🦶', verb: 'Stamp', motion: 'bounce' },
  { match: /\bdance/, emoji: '💃', verb: 'Dance', motion: 'bounce' },
  { match: /\bbrush/, emoji: '🪥', verb: 'Brush', motion: 'bounce' },
  { match: /\bturn/, emoji: '🔄', verb: 'Turn', motion: 'spin' },
  { match: /\bswing/, emoji: '🐒', verb: 'Swing', motion: 'spin' },
  { match: /\bnod|\bbend/, emoji: '🙇', verb: 'Nod', motion: 'spin' },
  { match: /\bstand/, emoji: '🧍', verb: 'Stand', motion: 'pulse' },
  { match: /\bgrin|\bsmile/, emoji: '😄', verb: 'Smile', motion: 'pulse' },
];

/** Reads as "have a go" rather than pretending to be specific. */
const FALLBACK_GLYPH: Glyph = { match: /.^/, emoji: '⭐', verb: 'Do', motion: 'pulse' };

/** Shown on an action the student has already ticked off. */
const DONE_EMOJI = '✅';

/**
 * Picks the picture for a step.
 *
 * Matches the verb that appears **earliest in the sentence**, not the first
 * entry in the table. The textbook does not always open with the action —
 * "Show me how you skip to school" is about skipping, and anchoring to the first
 * word gave every such step the same generic glyph. Scanning by position lets
 * the real verb win wherever it sits, while "Read what each animal says" still
 * picks `read` (position 0) over `say` (position 21).
 */
function activityGlyph(activityText: string): Glyph {
  const text = activityText.trim().toLowerCase();
  let best: { glyph: Glyph; at: number } | null = null;

  for (const glyph of ACTIVITY_GLYPHS) {
    const at = text.search(glyph.match);
    if (at === -1) continue;
    if (!best || at < best.at) best = { glyph, at };
  }

  return best?.glyph ?? FALLBACK_GLYPH;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    paddingBottom: Spacing.xl,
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
  body: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },

  // — The action page —
  actionCard: {
    alignItems: 'center',
    gap: Spacing.lg,
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.xl,
    borderWidth: 1,
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
    marginTop: Spacing.lg,
  },
  actionGlyph: {
    width: 112,
    height: 112,
    borderRadius: Radius.pill,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Emoji deliberately carry no fontFamily: Poppins has no emoji coverage, so
  // naming it would push the glyph through a fallback and lose the colour form.
  actionEmoji: {
    fontSize: 56,
    lineHeight: 68,
  },
  actionText: {
    fontSize: FontSizes.display,
    lineHeight: 32,
    fontFamily: Fonts.semibold,
    textAlign: 'center',
  },
  actionHint: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
    textAlign: 'center',
  },
  actionDone: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.semibold,
    textAlign: 'center',
  },

  // — Fixed footer —
  footer: {
    paddingTop: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderTopWidth: 1,
    gap: Spacing.md,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  dot: {
    height: 8,
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  /** The forward action takes the rest of the row, whatever else is beside it. */
  footerPrimary: {
    flex: 1,
  },

  // — The video page —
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

  // — Images on the last reading page —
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
