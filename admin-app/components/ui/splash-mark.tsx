import { useEffect } from 'react';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { LOGO_SQUIRCLE_D, MARK_FULL_D, MARK_OUTER_D } from '@/components/ui/logo';
import { Brand } from '@/constants/theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);

// Arc length of MARK_OUTER_D in viewBox units (0..1024), measured by flattening
// its cubic segments (~2707.4). Rounded up so the stroke never clips short of a
// full trace. Size-independent: strokeDasharray shares the path's coordinate
// space (the 1024x1024 viewBox), not the rendered pixel size.
const MARK_LENGTH = 2710;

// Total time the mark needs to fully draw, flood, and settle: the outline draw
// (900ms), the fill (starts 700ms, runs 350ms → 1050ms), and the settle bump
// (starts 880ms, runs 260ms → 1140ms — the last to finish), plus a short hold so
// the finished mark is seen before the app is revealed. Keep in sync with the
// withTiming/withDelay values in SplashMark's effect below. The root layout holds
// the splash for this length instead of gating on the auth session (which can
// resolve faster than the draw and cut it off).
export const SPLASH_MARK_DURATION_MS = 1300;

/**
 * Animated splash logo: the white brand mark draws itself onto the cobalt
 * squircle like a single pen stroke, floods solid, then clicks into place with
 * a subtle scale-settle. Driven imperatively on the UI thread (shared values +
 * withTiming) per the project's Android New-Architecture constraints — no
 * declarative `entering=` animations, no react-native-svg `<filter>`s. Honors
 * the OS "reduce motion" setting by rendering the finished mark immediately.
 */
export function SplashMark({ size = 132 }: { size?: number }) {
  const reduceMotion = useReducedMotion();
  const draw = useSharedValue(reduceMotion ? 1 : 0);
  const fill = useSharedValue(reduceMotion ? 1 : 0);
  const settle = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      draw.value = 1;
      fill.value = 1;
      settle.value = 0;
      return;
    }
    // Trace the outline, flood the fill overlapping its tail, then a tiny
    // up-and-back scale bump to settle it into place.
    draw.value = withTiming(1, { duration: 900, easing: Easing.inOut(Easing.cubic) });
    fill.value = withDelay(700, withTiming(1, { duration: 350, easing: Easing.out(Easing.cubic) }));
    settle.value = withDelay(
      880,
      withSequence(
        withTiming(1, { duration: 130, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 130, easing: Easing.in(Easing.quad) }),
      ),
    );
  }, [reduceMotion, draw, fill, settle]);

  // The "pen": trace the outer contour (dashoffset MARK_LENGTH -> 0), fading out
  // as the fill takes over so no half-stroke halo remains outside the edge.
  const strokeProps = useAnimatedProps(() => ({
    strokeDashoffset: MARK_LENGTH * (1 - draw.value),
    strokeOpacity: 1 - fill.value,
  }));

  // The "ink": the full evenodd mark fading in solid.
  const fillProps = useAnimatedProps(() => ({
    fillOpacity: fill.value,
  }));

  const settleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + 0.03 * settle.value }],
  }));

  return (
    <Animated.View style={settleStyle}>
      <Svg width={size} height={size} viewBox="0 0 1024 1024">
        <Path d={LOGO_SQUIRCLE_D} fill={Brand} />
        <AnimatedPath
          d={MARK_OUTER_D}
          stroke="#fff"
          strokeWidth={26}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          strokeDasharray={MARK_LENGTH}
          animatedProps={strokeProps}
        />
        <AnimatedPath
          d={MARK_FULL_D}
          fill="#fff"
          fillRule="evenodd"
          animatedProps={fillProps}
        />
      </Svg>
    </Animated.View>
  );
}
