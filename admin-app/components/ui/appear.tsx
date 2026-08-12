import type { ReactNode } from 'react';
import { useEffect } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

interface AppearProps {
  children: ReactNode;
  /** Stagger delay (ms) before the entrance starts. */
  delay?: number;
  /** Distance (px) the content slides up into place. Use 0 for a plain fade. */
  offset?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Mount entrance: fades and slides content up into place.
 *
 * Driven imperatively on the UI thread (shared value + `withTiming`) rather
 * than Reanimated's declarative `entering=` layout animations, which flicker
 * and glitch on Android's New Architecture. This runs identically on web and
 * native and never flashes the final frame. Honours the OS "reduce motion"
 * setting by rendering the content in place with no animation.
 */
export function Appear({ children, delay = 0, offset = 12, style }: AppearProps) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (reduceMotion) {
      progress.value = 1;
      return;
    }
    progress.value = withDelay(delay, withTiming(1, { duration: 320, easing: Easing.out(Easing.cubic) }));
  }, [delay, offset, progress, reduceMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * offset }],
  }));

  // Android draws an elevation shadow as a solid dark box when opacity is
  // animated on a view (or an ancestor) that carries `elevation` — the alpha is
  // applied per-primitive, so the shadow layer flashes dark mid-fade. Compositing
  // the subtree offscreen first applies the alpha to the finished result instead,
  // which removes the flicker. No-op on iOS (this is an Android-only View prop).
  return (
    <Animated.View needsOffscreenAlphaCompositing style={[style, animatedStyle]}>
      {children}
    </Animated.View>
  );
}
