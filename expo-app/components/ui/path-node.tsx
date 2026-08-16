import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { Fonts, FontSizes, Sizes, Spacing, type Accent } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Icon } from './icon';

/** What the item is. Chooses the picture and the word in the spoken label. */
export type PathNodeKind = 'lesson' | 'practice' | 'test';

/** Where the child is on the path. See `DESIGN_SYSTEM.md` §6.17. */
export type PathNodeState = 'done' | 'next' | 'later';

/**
 * The trail running from this node down to the next one. `'done'` when the node
 * *below* is complete — the path fills in behind the child, so the coloured run
 * always ends at the node they are on. `'none'` ends the path.
 */
export type PathNodeLine = 'none' | 'ahead' | 'done';

/**
 * Six-year-olds read the picture before the word — the same reasoning as
 * `ACTIVITY_GLYPHS` on the lesson screen. A lesson with a clip gets the clapper
 * board instead of the book, and a ▶ badge on top of that.
 */
const PICTURES: Record<PathNodeKind, string> = {
  lesson: '📖',
  practice: '✏️',
  test: '🏆',
};
const VIDEO_PICTURE = '🎬';

/** Emoji size per node size (spec §5.1): 30 on a 72pt node, 36 on an 88pt one. */
const PICTURE_SIZE = 30;
const PICTURE_SIZE_NEXT = 36;

/** The word each state contributes to the node's accessibility label. */
const SPOKEN_STATE: Record<PathNodeState, string> = {
  done: 'done',
  next: 'start here',
  later: 'later',
};

/** The line under the title. Short enough that a beginning reader can try it. */
const STATE_LABEL: Record<PathNodeState, string> = {
  done: 'done',
  next: 'Start here!',
  later: 'later',
};

/**
 * The serpentine: how far left or right of centre each node sits, as a
 * **fraction of the track width** so it scales with the phone instead of
 * drifting off a small screen. The cycle is centre → right → centre → left, so
 * the trail always straightens up between turns rather than zig-zagging.
 *
 * 0.22 is the largest offset that keeps an 88pt node and a `TITLE_WIDTH` title
 * inside the track on a 320pt phone: 0.5 − 0.22 = 0.28 of the track is left on
 * the near side, which is 80pt there against the 44pt the node's half needs.
 */
const SERPENTINE = [0, 0.22, 0, -0.22];

/**
 * Title clamp. A title is centred under its node, so it may spend at most
 * `2 × (0.5 − 0.22) = 0.56` of the track before it reaches the edge; 0.44 keeps
 * a margin and, with `numberOfLines`, stops a long title from running under the
 * node above or below it. The absolute cap stops a tablet from stretching two
 * words across half the screen.
 */
const TITLE_WIDTH = 0.44;
const TITLE_MAX_WIDTH = 220;

/**
 * The drawn gap between one node's title and the next node's circle. Tall
 * enough that the swoop across `SERPENTINE`'s widest step (0.44 of the track,
 * ~145pt on a 360pt phone) reads as a curve rather than a horizontal dash.
 */
const TRAIL_HEIGHT = Spacing.xxl * 2;
/** Breathing room so the stroke's round cap never touches the text above it. */
const TRAIL_PAD = Spacing.xs;
/** Dash and gap for the run the child has not reached yet. */
const TRAIL_DASH = [Sizes.pathLine * 1.5, Sizes.pathLine * 2.5];
/**
 * Control-point reach, as a fraction of the segment's height. Both control
 * points sit directly above/below their own end, so the trail leaves and
 * arrives vertically and consecutive segments meet without a kink.
 */
const TRAIL_TENSION = 0.55;

/** Ring geometry: how far the breath travels and how strong it starts. */
const RING_WIDTH = 3;
const RING_TRAVEL = 0.16;
const RING_OPACITY = 0.5;
const BREATH_MS = 1700;

const SINK_SPRING = { damping: 15, stiffness: 300, mass: 0.5 };

/**
 * How much darker the lip is than the circle above it.
 *
 * The palette gives each accent a solid, an on-solid and two soft washes — no
 * "one shade darker" entry, and this lip is the only surface that wants one.
 * Deriving it from `accent.solid` keeps the single source of truth in
 * `constants/theme.ts` instead of adding a seventh colour to all six accents.
 */
const LIP_SHADE = 0.72;

/** Multiply a `#rrggbb` token (every `Accents` entry is one) towards black. */
function shade(hex: string, factor: number): string {
  const value = parseInt(hex.slice(1), 16);
  const r = Math.round(((value >> 16) & 0xff) * factor);
  const g = Math.round(((value >> 8) & 0xff) * factor);
  const b = Math.round((value & 0xff) * factor);
  return `rgb(${r}, ${g}, ${b})`;
}

/** Where node `index` sits relative to the centre of the track, in points. */
function serpentineOffset(index: number, trackWidth: number): number {
  return SERPENTINE[index % SERPENTINE.length] * trackWidth;
}

interface TrailProps {
  /** Offsets from the track centre of this node and the one below it. */
  from: number;
  to: number;
  trackWidth: number;
  color: string;
  /** A run the child has not reached yet is dotted; a finished run is solid. */
  dashed: boolean;
}

/**
 * The curved run between two node centres.
 *
 * Drawn with `react-native-svg` rather than a column of small dot views: once
 * the nodes are offset the connector is a curve, and one `<Path>` gives an
 * exact cubic between two known points where stepped dots only approximate it
 * (and cost a view each). It sits in normal flow between two node blocks, so it
 * needs no absolute layout over the whole list and nothing has to overflow its
 * parent — which Android clips unpredictably.
 */
function Trail({ from, to, trackWidth, color, dashed }: TrailProps) {
  const startX = trackWidth / 2 + from;
  const endX = trackWidth / 2 + to;
  const startY = TRAIL_PAD;
  const endY = TRAIL_HEIGHT - TRAIL_PAD;
  const reach = (endY - startY) * TRAIL_TENSION;
  const d = `M ${startX} ${startY} C ${startX} ${startY + reach}, ${endX} ${endY - reach}, ${endX} ${endY}`;

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      <Svg width={trackWidth} height={TRAIL_HEIGHT}>
        <Path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={Sizes.pathLine}
          strokeLinecap="round"
          strokeDasharray={dashed ? TRAIL_DASH : undefined}
        />
      </Svg>
    </View>
  );
}

interface PathNodeProps {
  title: string;
  kind: PathNodeKind;
  /** A lesson with a playable clip. Changes the picture and adds a ▶ badge. */
  hasVideo?: boolean;
  state: PathNodeState;
  /** The chapter's accent — the node's own colour. */
  accent: Accent;
  line: PathNodeLine;
  /** Position on the path. Drives the serpentine, nothing else. */
  index: number;
  /** Width the path has to play with — the screen's content width. */
  trackWidth: number;
  onPress: () => void;
}

/**
 * One stop on a chapter's winding path.
 *
 * The node steps left or right of centre by its index and the trail curves down
 * to the next one, so the screen reads as a route to walk rather than a list to
 * scan. The circle and the title under it are one button. Nothing is ever
 * locked — a child repeats a lesson or follows whatever the teacher is on, so
 * every node opens on a single tap and "later" is a hint, not a gate.
 *
 * The press sinks the circle onto its lip rather than scaling it, which is why
 * this does not use `PressableScale`: about twenty other files depend on that
 * primitive's scale-and-fade and none of them want this. The motion is
 * imperative (shared values + `withTiming`/`withSpring`) per `AGENTS.md`, and
 * `useReducedMotion` parks the breathing ring mid-travel.
 */
export function PathNode({
  title,
  kind,
  hasVideo = false,
  state,
  accent,
  line,
  index,
  trackWidth,
  onPress,
}: PathNodeProps) {
  const reduceMotion = useReducedMotion();
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const border = useThemeColor({}, 'border');
  const surface = useThemeColor({}, 'surface');
  const background = useThemeColor({}, 'background');
  const success = useThemeColor({}, 'success');
  const star = useThemeColor({}, 'star');

  const size = state === 'next' ? Sizes.pathNodeNext : Sizes.pathNode;
  const later = state === 'later';
  const picture = kind === 'lesson' && hasVideo ? VIDEO_PICTURE : PICTURES[kind];
  const pictureSize = state === 'next' ? PICTURE_SIZE_NEXT : PICTURE_SIZE;

  const offset = serpentineOffset(index, trackWidth);
  const titleWidth = Math.min(trackWidth * TITLE_WIDTH, TITLE_MAX_WIDTH);

  // 0 = resting, 1 = sunk onto the lip.
  const sink = useSharedValue(0);
  const sinkStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sink.value * Sizes.pathNodeLip }],
  }));

  // 0 = ring hugging the circle at full strength, 1 = expanded and faded out.
  const breath = useSharedValue(0);
  useEffect(() => {
    if (state !== 'next') breath.value = 0;
    else if (reduceMotion) breath.value = 0.5;
    else {
      breath.value = withRepeat(
        withTiming(1, { duration: BREATH_MS, easing: Easing.inOut(Easing.sin) }),
        -1,
        true,
      );
    }
    return () => cancelAnimation(breath);
  }, [breath, reduceMotion, state]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + RING_TRAVEL * breath.value }],
    opacity: RING_OPACITY * (1 - breath.value),
  }));

  function handlePress() {
    // Matches `PressableScale`: every tappable surface in this app answers with
    // a light tap so the whole thing feels alive.
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress();
  }

  return (
    <View style={styles.stop}>
      {/* `left` on a relative view, not a transform: Yoga applies it during
          layout, so the touch target moves with the circle on both platforms. */}
      <Pressable
        onPress={handlePress}
        onPressIn={() => {
          sink.value = withTiming(1, { duration: 80 });
        }}
        onPressOut={() => {
          sink.value = withSpring(0, SINK_SPRING);
        }}
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${kind === 'lesson' && hasVideo ? 'video lesson' : kind}, ${SPOKEN_STATE[state]}`}
        accessibilityHint="Opens this item"
        style={[styles.tap, { left: offset }]}>
        <View style={[styles.node, { width: size, height: size + Sizes.pathNodeLip }]}>
          {state === 'next' ? (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.ring,
                { width: size, height: size, borderRadius: size / 2, borderColor: accent.solid },
                ringStyle,
              ]}
            />
          ) : null}

          {/* The lip stays put; the circle above it is what moves on press. A
              later node has no lip, but the box still reserves its height so
              every circle on the path sits on the same rhythm. */}
          {later ? null : (
            <View
              style={[
                styles.lip,
                {
                  width: size,
                  height: size,
                  borderRadius: size / 2,
                  backgroundColor: shade(accent.solid, LIP_SHADE),
                },
              ]}
            />
          )}

          <Animated.View style={[styles.sink, { width: size, height: size }, sinkStyle]}>
            <View
              style={[
                styles.circle,
                { borderRadius: size / 2 },
                later
                  ? {
                      backgroundColor: surface,
                      borderColor: border,
                      borderWidth: Sizes.fieldBorder,
                      // Android draws a dashed border on a rounded view as
                      // solid; the muted fill still separates it from the path.
                      borderStyle: 'dashed',
                    }
                  : { backgroundColor: accent.solid },
              ]}>
              {/* No `fontFamily`: Poppins carries no emoji, and naming it makes
                  the platform fall back per-glyph instead of drawing the colour
                  emoji outright. */}
              <Text
                style={[
                  styles.picture,
                  { fontSize: pictureSize, lineHeight: Math.round(pictureSize * 1.25) },
                  later ? styles.pictureLater : null,
                ]}>
                {picture}
              </Text>
            </View>

            {state === 'done' ? (
              <>
                <View style={[styles.badge, styles.badgeStar, { backgroundColor: background }]}>
                  <Icon name="sparkles" size={14} color={star} strokeWidth={2.5} />
                </View>
                <View style={[styles.badge, styles.badgeTick, { backgroundColor: background }]}>
                  <Icon name="check-circle" size={18} color={success} />
                </View>
              </>
            ) : null}

            {hasVideo ? (
              <View style={[styles.badge, styles.badgeVideo, { backgroundColor: background }]}>
                <Icon name="play" size={11} color={accent.solid} />
              </View>
            ) : null}
          </Animated.View>
        </View>

        <View style={[styles.label, { maxWidth: titleWidth }]}>
          <Text
            style={[
              styles.title,
              { color: later ? muted : text },
              state === 'next' ? styles.titleNext : null,
            ]}
            numberOfLines={2}>
            {title}
          </Text>
          <Text
            style={[
              styles.state,
              { color: state === 'done' ? success : state === 'next' ? accent.solid : muted },
            ]}>
            {STATE_LABEL[state]}
          </Text>
        </View>
      </Pressable>

      {line === 'none' ? null : (
        <Trail
          from={offset}
          to={serpentineOffset(index + 1, trackWidth)}
          trackWidth={trackWidth}
          color={line === 'done' ? accent.solid : border}
          dashed={line === 'ahead'}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stop: {
    // The node is centred in the track and then offset by `left`, so the SVG
    // trail below it — laid out at the full track width — shares its origin.
    alignItems: 'center',
  },
  tap: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  node: {
    position: 'relative',
  },
  ring: {
    position: 'absolute',
    top: 0,
    left: 0,
    borderWidth: RING_WIDTH,
  },
  lip: {
    position: 'absolute',
    top: Sizes.pathNodeLip,
    left: 0,
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
  },
  sink: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  circle: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  picture: {
    textAlign: 'center',
  },
  pictureLater: {
    opacity: 0.45,
  },
  badge: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeStar: {
    top: -Spacing.xs,
    right: -Spacing.xs,
  },
  badgeTick: {
    bottom: -Spacing.xs,
    right: -Spacing.xs,
  },
  badgeVideo: {
    bottom: -Spacing.xs,
    left: -Spacing.xs,
  },
  label: {
    alignItems: 'center',
    gap: 2,
  },
  title: {
    fontSize: FontSizes.body,
    lineHeight: 20,
    fontFamily: Fonts.semibold,
    textAlign: 'center',
  },
  titleNext: {
    fontFamily: Fonts.bold,
  },
  state: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.medium,
    textAlign: 'center',
  },
});
