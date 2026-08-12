import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

const MASCOT_ANIMATED = require('@/assets/images/mascot-robot.webp');
const MASCOT_IDLE = require('@/assets/images/mascot-robot-idle.png');

/**
 * Intrinsic canvas of both files (496×368). The robot only fills the middle
 * ~45% of that width — the surrounding transparency is the room the animation
 * swings through, so the canvas has to be laid out generously, not cropped to
 * the resting silhouette.
 */
export const MASCOT_ASPECT = 496 / 368;

/**
 * One full pass of the animated WebP: 66 frames at 40ms, read off the file's
 * own frame durations. The file declares an infinite loop count, so the "play
 * once" has to be timed here rather than left to the decoder.
 *
 * The bundled file is a trimmed cut of the supplied art — see §6.12 of
 * `docs/DESIGN_SYSTEM.md`. Re-cut the asset and this constant changes with it.
 */
const PLAY_MS = 2640;

interface MascotRobotProps {
  /** Canvas width in points; the height follows `MASCOT_ASPECT`. */
  width: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * The robot mascot: plays its animation once, then holds the resting pose.
 *
 * Two stacked layers rather than one. `mascot-robot-idle.png` *is* the last
 * frame of `mascot-robot.webp` (verified pixel-wise), so once the pass is over
 * the animated layer unmounts and the still becomes visible in the same commit
 * — the stop reads as a freeze on the final pose, with no swap and no flash.
 * The still is mounted (invisible) from the start so it is already decoded when
 * that hand-off happens.
 *
 * Purely decorative, like the rest of the celebration artwork: no touch target,
 * no accessibility label. With "reduce motion" on, only the still is rendered.
 */
export function MascotRobot({ width, style }: MascotRobotProps) {
  const reduceMotion = useReducedMotion();
  const [settled, setSettled] = useState(reduceMotion);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (reduceMotion) setSettled(true);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [reduceMotion]);

  /**
   * The pass is timed from `onLoad`, not from mount: nothing decodes until the
   * asset is ready, and on a cold start a mount-time timer would cut the tail
   * of the animation off.
   */
  function startPass() {
    if (settled || timer.current) return;
    timer.current = setTimeout(() => setSettled(true), PLAY_MS);
  }

  return (
    <View style={[{ width, height: width / MASCOT_ASPECT }, style]} pointerEvents="none">
      {settled ? null : (
        <Image
          source={MASCOT_ANIMATED}
          style={StyleSheet.absoluteFill}
          contentFit="contain"
          // No cross-fade on load: the still sits underneath and would show
          // through a fading animated layer.
          transition={0}
          onLoad={startPass}
          // If the animated file ever fails to decode, land on the pose rather
          // than an empty frame.
          onError={() => setSettled(true)}
          accessibilityIgnoresInvertColors
        />
      )}

      <Image
        source={MASCOT_IDLE}
        style={[StyleSheet.absoluteFill, { opacity: settled ? 1 : 0 }]}
        contentFit="contain"
        transition={0}
        accessibilityIgnoresInvertColors
      />
    </View>
  );
}
