import { Image as ExpoImage } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { Spacing } from '@/constants/theme';
import type { LessonLanguage } from '@/lib/lesson-language';
import { speak } from '@/lib/speak';
import type { LessonStep } from '@/lib/types';

/** Full cycle of one breath, out and back. Matches the ring in `path-node.tsx`. */
const BREATH_MS = 1700;
/**
 * How far the picture grows on the in-breath. Not sampled — this step carries
 * no mockup — but not invented either: it is the "listen / say / sing" pulse
 * DESIGN_SYSTEM.md §6.17 already gives the topic-page action pictures, and an
 * intro step is always the "Listen" mode (`mode-chip.tsx`).
 */
const BREATH_TRAVEL = 0.07;

interface IntroStepProps {
  step: LessonStep;
  language: LessonLanguage;
  onResolvedChange: (resolved: boolean) => void;
}

/**
 * "Listen" — the big picture and nothing else.
 *
 * There is nothing to touch, so there is nothing to resolve: an intro never
 * holds Next. It exists to be heard rather than read, so it speaks its own
 * prompt once instead of waiting for the child to find a speaker button.
 */
export function IntroStep({ step, language, onResolvedChange }: IntroStepProps) {
  const reduceMotion = useReducedMotion();
  const prompt = language === 'mr' ? (step.promptMr ?? step.promptEn) : step.promptEn;

  // 0 = resting, 1 = fully breathed in. A perpetual loop has no "end", so
  // reduced motion parks it mid-travel rather than snapping to either edge —
  // exactly how `path-node.tsx` parks its breathing ring.
  const breath = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) {
      breath.value = 0.5;
    } else {
      breath.value = withRepeat(
        withTiming(1, { duration: BREATH_MS, easing: Easing.inOut(Easing.sin) }),
        -1,
        true,
      );
    }
    return () => cancelAnimation(breath);
  }, [breath, reduceMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + BREATH_TRAVEL * breath.value }],
  }));

  // Re-said whenever the step or the language changes, not only on first mount.
  useEffect(() => {
    if (prompt) void speak(prompt, language);
  }, [prompt, language]);

  useEffect(() => {
    onResolvedChange(true);
  }, [onResolvedChange]);

  return (
    <View style={styles.root}>
      <Animated.View style={animatedStyle}>
        {step.glyph ? (
          // No fontFamily: Poppins carries no emoji, and naming it drops the
          // colour glyph through a per-character fallback.
          <Text style={styles.glyph}>{step.glyph}</Text>
        ) : step.imageUrl ? (
          <ExpoImage source={{ uri: step.imageUrl }} style={styles.image} contentFit="contain" transition={150} />
        ) : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.md },
  glyph: { fontSize: 96, lineHeight: 120, textAlign: 'center' },
  image: { width: 220, height: 220 },
});
