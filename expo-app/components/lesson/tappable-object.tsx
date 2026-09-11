import * as Haptics from 'expo-haptics';
import { Image as ExpoImage } from 'expo-image';
import { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { accentSurface, Radius, Sizes, type Accent } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { LessonLanguage } from '@/lib/lesson-language';
import { speak } from '@/lib/speak';
import type { LessonStepItem } from '@/lib/types';

/**
 * The label for an item in the chosen language.
 *
 * Marathi falls back to English rather than showing a blank: a step with only
 * half its translation still teaches, and an empty tile teaches nothing. Shared
 * by all four step screens.
 */
export function labelFor(item: LessonStepItem, language: LessonLanguage): string {
  if (language === 'mr') return item.labelMr ?? item.labelEn;
  return item.labelEn;
}

/** How far the object grows once the child has touched it. */
const TOUCHED_SCALE = 1.12;
/** A wrong answer's nudge. Small: it says "not that one", not "you failed". */
const SHAKE_DISTANCE = 8;
const SPRING = { damping: 12, stiffness: 220, mass: 0.6 };

interface TappableObjectProps {
  item: LessonStepItem;
  language: LessonLanguage;
  accent: Accent;
  /** Defaults to `Sizes.tapObject`. A crowded row passes `tapObjectSmall`. */
  size?: number;
  touched: boolean;
  /** Bump this to replay the wrong-answer nudge. Quiz only. */
  shakeToken?: number;
  onPress: () => void;
}

/**
 * One thing a child touches: an apple, a digit, an animal.
 *
 * It grows and STAYS grown once touched, and sits at 45% opacity until then, so
 * the screen shows what is left to do without a counter a six-year-old would
 * have to read. That is why this is not `PressableScale` — that primitive
 * springs back on release, and about twenty other files depend on it doing so.
 *
 * A wrong answer nudges the object and never colours it. The client asked for
 * this twice: no red cross, nothing disabled, nothing that reads as failure.
 */
export function TappableObject({
  item,
  language,
  accent,
  size = Sizes.tapObject,
  touched,
  shakeToken = 0,
  onPress,
}: TappableObjectProps) {
  const scheme = useColorScheme();
  const reduceMotion = useReducedMotion();
  const label = labelFor(item, language);

  const scale = useSharedValue(1);
  const nudge = useSharedValue(0);

  useEffect(() => {
    const target = touched ? TOUCHED_SCALE : 1;
    scale.value = reduceMotion ? target : withSpring(target, SPRING);
  }, [reduceMotion, scale, touched]);

  useEffect(() => {
    // 0 is the initial render, which is not a wrong answer.
    if (shakeToken === 0 || reduceMotion) return;
    nudge.value = withSequence(
      withTiming(-SHAKE_DISTANCE, { duration: 60 }),
      withTiming(SHAKE_DISTANCE, { duration: 60 }),
      withTiming(0, { duration: 60 }),
    );
  }, [nudge, reduceMotion, shakeToken]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateX: nudge.value }],
  }));

  function handlePress() {
    // Matches every other tappable surface in this app.
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    void speak(label, language);
    onPress();
  }

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${touched ? 'touched' : 'not yet touched'}`}
        style={[
          styles.object,
          {
            width: size,
            height: size,
            backgroundColor: accentSurface(accent, scheme),
            opacity: touched ? 1 : 0.45,
          },
        ]}>
        {item.glyph ? (
          // No fontFamily: Poppins carries no emoji, and naming it drops the
          // colour glyph through a per-character fallback.
          <Text style={[styles.glyph, { fontSize: size * 0.5, lineHeight: size * 0.62 }]}>
            {item.glyph}
          </Text>
        ) : item.imageUrl ? (
          <ExpoImage source={{ uri: item.imageUrl }} style={styles.image} contentFit="contain" transition={150} />
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  object: {
    borderRadius: Radius.xl,
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyph: { textAlign: 'center' },
  image: { width: '78%', height: '78%' },
});
