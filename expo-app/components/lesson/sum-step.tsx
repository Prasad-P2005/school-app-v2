import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { Appear } from '@/components/ui/appear';
import { Fonts, FontSizes, Radius, Sizes, Spacing, type Accent } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { LessonLanguage } from '@/lib/lesson-language';
import { speak } from '@/lib/speak';
import type { LessonStep, LessonStepItem } from '@/lib/types';
import { TappableObject } from './tappable-object';

/** Above four in a row, the objects step down a size so they still fit a 320pt phone. Mirrors `TapStep`. */
const CROWDED = 4;

/** Stagger between one object's flight into the basket and the next's. */
const TRAVEL_STAGGER_MS = 120;
/** How long one object's flight takes. */
const TRAVEL_DURATION_MS = 240;
/**
 * How far an object drifts toward the basket and lifts on the way. Chosen, not
 * sampled — like `Sizes.tapObject`, this animation has no mockup behind it. The
 * flight is a stylised gesture toward the basket rather than a measured path to
 * its exact position, which would need a layout measurement this step doesn't do.
 */
const TRAVEL_DISTANCE = 36;
const TRAVEL_LIFT = 14;
/** How much an object shrinks by the end of its flight. */
const TRAVEL_SHRINK = 0.6;

interface SumStepProps {
  step: LessonStep;
  accent: Accent;
  language: LessonLanguage;
  onResolvedChange: (resolved: boolean) => void;
}

interface TravelingItemProps {
  item: LessonStepItem;
  index: number;
  language: LessonLanguage;
  accent: Accent;
  size: number;
  touched: boolean;
  /** True once the sum is complete — starts this item's flight into the basket. */
  travel: boolean;
  onPress: () => void;
}

/**
 * One addend, wrapped with its own flight into the basket.
 *
 * The shared value lives on this per-item instance rather than on a shared
 * array in `SumStep` — the same reasoning `TappableObject` uses for owning its
 * own grow and shake. Reduced motion jumps straight to the landed frame (fully
 * shrunk and faded) rather than skipping the disappearance: the object really
 * is meant to be gone once the sum is done, the same way `TappableObject`'s
 * grow snaps straight to its touched size under reduced motion.
 */
function TravelingItem({ item, index, language, accent, size, touched, travel, onPress }: TravelingItemProps) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    if (!travel) return;
    progress.value = reduceMotion
      ? 1
      : withDelay(index * TRAVEL_STAGGER_MS, withTiming(1, { duration: TRAVEL_DURATION_MS }));
  }, [index, progress, reduceMotion, travel]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [
      { translateX: progress.value * TRAVEL_DISTANCE },
      { translateY: progress.value * -TRAVEL_LIFT },
      { scale: 1 - progress.value * TRAVEL_SHRINK },
    ],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <TappableObject item={item} language={language} accent={accent} size={size} touched={touched} onPress={onPress} />
    </Animated.View>
  );
}

/**
 * "Let's add them together!" — `TapStep` with grouping and a basket.
 *
 * The two addends sit either side of a `+`; once every object across both has
 * been touched they fly into the 🧺 one after another and the answer line
 * appears underneath — the same completion beat as `TapStep`, with a picture
 * for what the sum actually did.
 */
export function SumStep({ step, accent, language, onResolvedChange }: SumStepProps) {
  const text = useThemeColor({}, 'text');
  const card = useThemeColor({}, 'card');
  const [touched, setTouched] = useState<Set<string>>(() => new Set());

  // A different step is a different pair of groups.
  useEffect(() => setTouched(new Set()), [step.id]);

  const groupOne = step.items.filter((item) => item.groupIndex === 1);
  const groupTwo = step.items.filter((item) => item.groupIndex === 2);

  const answer = language === 'mr' ? (step.answerMr ?? step.answerEn) : step.answerEn;

  // An authored step missing an addend group must not trap the child on the
  // page — the same authoring-mistake escape `TapStep` and `QuizStep` use.
  const resolved = touched.size >= step.items.length || groupOne.length === 0 || groupTwo.length === 0;

  useEffect(() => {
    onResolvedChange(resolved);
  }, [onResolvedChange, resolved]);

  // Said once, when the sum completes — not on every re-render. Exactly `TapStep`'s shape.
  const complete = resolved && step.items.length > 0;
  useEffect(() => {
    if (complete && answer) void speak(answer, language);
  }, [answer, complete, language]);

  const size = useMemo(
    () => (step.items.length > CROWDED ? Sizes.tapObjectSmall : Sizes.tapObject),
    [step.items.length],
  );

  function handleTouch(id: string) {
    setTouched((previous) => {
      const next = new Set(previous);
      next.add(id);
      return next;
    });
  }

  return (
    <View style={styles.root}>
      <View style={styles.row}>
        {groupOne.map((item, index) => (
          <TravelingItem
            key={item.id}
            item={item}
            index={index}
            language={language}
            accent={accent}
            size={size}
            touched={touched.has(item.id)}
            travel={complete}
            onPress={() => handleTouch(item.id)}
          />
        ))}

        <Text style={[styles.symbol, { color: text }]}>+</Text>

        {groupTwo.map((item, index) => (
          <TravelingItem
            key={item.id}
            item={item}
            index={groupOne.length + index}
            language={language}
            accent={accent}
            size={size}
            touched={touched.has(item.id)}
            travel={complete}
            onPress={() => handleTouch(item.id)}
          />
        ))}

        <Text style={[styles.symbol, { color: text }]}>=</Text>

        <View style={[styles.basket, { width: size, height: size }]}>
          {/* No fontFamily on emoji. */}
          <Text style={[styles.basketGlyph, { fontSize: size * 0.5, lineHeight: size * 0.62 }]}>🧺</Text>
        </View>
      </View>

      {complete && answer ? (
        <Appear offset={10}>
          <View style={[styles.answer, { backgroundColor: card }]}>
            {/* The point of this screen: a child who cannot read SEES
                "1 + 1 = 2" before the app says it. Derived from the same
                groups the objects just flew out of, not authored copy. */}
            <Text style={[styles.equation, { color: text }]}>
              {groupOne.length} + {groupTwo.length} = {step.items.length}
            </Text>
            <Text style={[styles.answerText, { color: text }]}>{answer}</Text>
          </View>
        </Appear>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', gap: Spacing.xl },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  symbol: {
    fontSize: FontSizes.title,
    fontFamily: Fonts.bold,
  },
  basket: {
    borderRadius: Radius.xl,
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  basketGlyph: { textAlign: 'center' },
  answer: {
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  /** The equation itself, above the sentence — the thing a non-reading child
   *  actually needs. Same size as the row's own `+`/`=` symbols, so the
   *  reveal reads as the continuation of what was just on screen. */
  equation: {
    fontSize: FontSizes.title,
    lineHeight: 32,
    fontFamily: Fonts.bold,
    textAlign: 'center',
  },
  answerText: {
    fontSize: FontSizes.subtitle,
    fontFamily: Fonts.semibold,
    textAlign: 'center',
  },
});
