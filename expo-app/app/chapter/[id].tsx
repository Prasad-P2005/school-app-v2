import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { MascotRobot } from '@/components/celebration/mascot-robot';
import { Appear } from '@/components/ui/appear';
import { ChapterProgressCard } from '@/components/ui/chapter-progress-card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorView } from '@/components/ui/error-view';
import { Loading } from '@/components/ui/loading';
import { PathNode, type PathNodeKind, type PathNodeLine, type PathNodeState } from '@/components/ui/path-node';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { UnitStar } from '@/components/ui/unit-card';
import { accentAt, Fonts, FontSizes, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api } from '@/lib/api';
import type { ChapterDetail } from '@/lib/types';

/** Caps the mascot so it never dwarfs the path it is congratulating. */
const MASCOT_MAX_WIDTH = 260;

/** One item on the path, flattened out of the chapter's three lists. */
interface PathItem {
  id: string;
  kind: PathNodeKind;
  title: string;
  hasVideo: boolean;
  completed: boolean;
}

/**
 * Topics in their authored order, then practices, then tests — the order a
 * child should work through, and the order the three old sections implied.
 */
function buildPath(chapter: ChapterDetail): PathItem[] {
  const topics = [...chapter.topics].sort((a, b) => a.order - b.order);
  return [
    ...topics.map((topic) => ({
      id: topic.id,
      kind: 'lesson' as const,
      title: topic.title,
      hasVideo: topic.hasVideo,
      completed: topic.completed,
    })),
    ...chapter.practices.map((practice) => ({
      id: practice.id,
      kind: 'practice' as const,
      title: practice.title,
      hasVideo: false,
      completed: practice.completed,
    })),
    ...chapter.tests.map((test) => ({
      id: test.id,
      kind: 'test' as const,
      title: test.title,
      hasVideo: false,
      completed: test.completed,
    })),
  ];
}

/**
 * One unit as a winding path: a summary card, then a node for every lesson,
 * practice and test in the order they should be done, stepping left and right
 * down the screen with a curved trail between them.
 *
 * Most Class 1 children cannot read the interface, so the screen works through
 * pictures, order and sound instead of three lists of identical rows. Nothing
 * is locked — every node opens on one tap, and the old expand-then-open step is
 * gone.
 */
export default function ChapterDetailScreen() {
  const { width } = useWindowDimensions();
  const { id } = useLocalSearchParams<{ id: string }>();
  const muted = useThemeColor({}, 'muted');

  const fetcher = useCallback((signal: AbortSignal) => api.getChapterDetail(id, { signal }), [id]);
  const { data: chapter, loading, error, refreshing, refetch } = useApi<ChapterDetail>(fetcher, {
    enabled: !!id,
  });

  // Progress is written by the screens this one pushes to — "I finished!" on a
  // lesson, a submitted test. Without re-reading on the way back, the child
  // would return to a path that still shows the lesson they just completed as
  // the next thing to do. The first focus is the mount fetch, so it is skipped.
  const focused = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (!focused.current) {
        focused.current = true;
        return;
      }
      refetch();
    }, [refetch]),
  );

  if (loading) return <Loading label="Loading unit…" />;
  if (error || !chapter) {
    return <ErrorView message={error ?? 'Unit unavailable.'} onRetry={() => refetch()} />;
  }

  // By position, not by id hash: a hash collides for neighbouring units about
  // one time in six, so a subject's list visibly repeated colours. `order` is
  // the key the subject screen uses too, so both agree.
  const accent = accentAt(chapter.order - 1);
  // The room the path has to wind in: the screen minus this screen's gutters.
  // Every horizontal offset in `PathNode` is a fraction of this, so the trail
  // holds its shape on a 320pt phone and on a tablet.
  const trackWidth = width - Spacing.lg * 2;
  const items = buildPath(chapter);
  // The one node to open next: the first thing still outstanding. Everything
  // after it is "later" — a hint about where to go, never a lock.
  const nextIndex = items.findIndex((item) => !item.completed);
  const complete = items.length > 0 && nextIndex === -1;

  function open(item: PathItem) {
    if (item.kind === 'lesson') router.push(`/topic/${item.id}`);
    else if (item.kind === 'practice') router.push(`/practice/${item.id}`);
    else router.push(`/test/${item.id}`);
  }

  return (
    <Screen bleed refreshing={refreshing} onRefresh={() => refetch(true)}>
      <ScreenHeader
        title={chapter.title}
        titleColor={accent.solid}
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
        trailing={<UnitStar number={chapter.order} />}
      />

      <View style={styles.body}>
        <Appear>
          <ChapterProgressCard
            title={chapter.title}
            description={chapter.description}
            progress={chapter.progress}
            accent={accent}
          />
        </Appear>

        {items.length === 0 ? (
          <EmptyState icon="file-text" title="Nothing here yet" hint="This unit has no content." />
        ) : (
          <View style={styles.path}>
            {items.map((item, index) => {
              const state: PathNodeState = item.completed
                ? 'done'
                : index === nextIndex
                  ? 'next'
                  : 'later';
              // The run of trail below this node belongs to the node under it:
              // the path only colours in as far as the child has got.
              const line: PathNodeLine =
                index === items.length - 1
                  ? 'none'
                  : items[index + 1].completed
                    ? 'done'
                    : 'ahead';

              return (
                <Appear key={item.id} delay={Math.min(index, 10) * 45}>
                  <PathNode
                    title={item.title}
                    kind={item.kind}
                    hasVideo={item.hasVideo}
                    state={state}
                    accent={accent}
                    line={line}
                    index={index}
                    trackWidth={trackWidth}
                    onPress={() => open(item)}
                  />
                </Appear>
              );
            })}
          </View>
        )}

        {complete ? (
          <View style={styles.celebration}>
            {/* No <Appear> around the robot: it carries its own entrance — it
                flies in and lands — and a fade over that softens the landing. */}
            <MascotRobot width={Math.min(width - Spacing.screen * 2, MASCOT_MAX_WIDTH)} />
            <Appear delay={200} style={styles.celebrationCopy}>
              <Text style={[styles.celebrationTitle, { color: accent.solid }]}>Unit finished!</Text>
              <Text style={[styles.celebrationBody, { color: muted }]}>
                You did every lesson here. Well done!
              </Text>
            </Appear>
          </View>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    // `lg`, not `screen`. DESIGN_SYSTEM.md §2 names this screen in the 16pt
    // app-shell list, and every sibling (subject, subjects, topic, test,
    // practice, home) insets 16. §7's "always 20" is the forms rule.
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    gap: Spacing.xl,
  },
  path: {
    // No gap: each node draws the curved trail down to the next one, so any
    // spacing here would break the path into disconnected pieces.
    paddingTop: Spacing.sm,
  },
  celebration: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  celebrationCopy: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  celebrationTitle: {
    fontSize: FontSizes.display,
    lineHeight: 30,
    fontFamily: Fonts.bold,
    textAlign: 'center',
  },
  celebrationBody: {
    fontSize: FontSizes.small,
    lineHeight: 20,
    fontFamily: Fonts.regular,
    textAlign: 'center',
  },
});
