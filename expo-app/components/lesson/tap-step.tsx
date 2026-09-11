import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Appear } from '@/components/ui/appear';
import { Fonts, FontSizes, Radius, Sizes, Spacing, type Accent } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { LessonLanguage } from '@/lib/lesson-language';
import { speak } from '@/lib/speak';
import type { LessonStep } from '@/lib/types';
import { TappableObject } from './tappable-object';

/** Above four in a row, the objects step down a size so they still fit a 320pt phone. */
const CROWDED = 4;

interface TapStepProps {
  step: LessonStep;
  accent: Accent;
  language: LessonLanguage;
  onResolvedChange: (resolved: boolean) => void;
}

/**
 * "Let's count together!" — a row of things to touch.
 *
 * Every object says its own name, so one screen teaches the object and the word
 * for it in whichever language the child is in. The step resolves when all of
 * them have been touched; untouched objects sit at 45% opacity, which is the
 * whole progress indicator.
 */
export function TapStep({ step, accent, language, onResolvedChange }: TapStepProps) {
  const text = useThemeColor({}, 'text');
  const card = useThemeColor({}, 'card');
  const [touched, setTouched] = useState<Set<string>>(() => new Set());

  // A different step is a different row of objects.
  useEffect(() => setTouched(new Set()), [step.id]);

  const answer = language === 'mr' ? (step.answerMr ?? step.answerEn) : step.answerEn;

  // An authored step with no items must not trap the child on the page.
  const resolved = step.items.length === 0 || touched.size >= step.items.length;

  useEffect(() => {
    onResolvedChange(resolved);
  }, [onResolvedChange, resolved]);

  // Said once, when the last object is touched — not on every re-render.
  const complete = resolved && step.items.length > 0;
  useEffect(() => {
    if (complete && answer) void speak(answer, language);
  }, [answer, complete, language]);

  const size = useMemo(
    () => (step.items.length > CROWDED ? Sizes.tapObjectSmall : Sizes.tapObject),
    [step.items.length],
  );

  return (
    <View style={styles.root}>
      <View style={styles.row}>
        {step.items.map((item) => (
          <TappableObject
            key={item.id}
            item={item}
            language={language}
            accent={accent}
            size={size}
            touched={touched.has(item.id)}
            onPress={() =>
              setTouched((previous) => {
                const next = new Set(previous);
                next.add(item.id);
                return next;
              })
            }
          />
        ))}
      </View>

      {complete && answer ? (
        <Appear offset={10}>
          <View style={[styles.answer, { backgroundColor: card }]}>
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
    justifyContent: 'center',
    gap: Spacing.md,
  },
  answer: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  answerText: {
    fontSize: FontSizes.subtitle,
    fontFamily: Fonts.semibold,
    textAlign: 'center',
  },
});
