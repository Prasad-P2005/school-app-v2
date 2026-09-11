import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { Appear } from '@/components/ui/appear';
import { Fonts, FontSizes, Sizes, Spacing, type Accent } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { LessonLanguage } from '@/lib/lesson-language';
import { speak } from '@/lib/speak';
import type { LessonStep, LessonStepItem } from '@/lib/types';
import { TappableObject } from './tappable-object';

/** The client's copy, verbatim. A wrong answer is an invitation, not a verdict. */
const RETRY = { en: "Let's try again!", mr: 'पुन्हा प्रयत्न करूया!' };
const PRAISE = { en: 'Great!', mr: 'छान!' };

/** Above four choices, the objects step down a size so they still fit a 320pt phone. Mirrors `TapStep`/`SumStep`. */
const CROWDED = 4;

interface QuizStepProps {
  step: LessonStep;
  accent: Accent;
  language: LessonLanguage;
  onResolvedChange: (resolved: boolean) => void;
}

/**
 * "Try it yourself!" — the practice question, graded here on the device.
 *
 * Graded locally on purpose (spec §7.2): a six-year-old needs the reward in the
 * same frame as the touch, and a round trip per tap would arrive late and fail
 * on a classroom connection. Nothing is recorded — this is play, not a test.
 *
 * A wrong choice gets a nudge and a warm line. It is NOT coloured `danger`, NOT
 * disabled, and NOT counted. The client wrote that rule twice, so it is a rule.
 */
export function QuizStep({ step, accent, language, onResolvedChange }: QuizStepProps) {
  const muted = useThemeColor({}, 'muted');
  const success = useThemeColor({}, 'success');
  const star = useThemeColor({}, 'star');

  const [foundIt, setFoundIt] = useState(false);
  const [wrongToken, setWrongToken] = useState<Record<string, number>>({});

  useEffect(() => {
    setFoundIt(false);
    setWrongToken({});
  }, [step.id]);

  // A step where nobody marked an answer correct is an authoring mistake. Let
  // the child move on rather than stranding them on an unanswerable page.
  const hasAnswer = step.items.some((item) => item.isCorrect);
  const resolved = foundIt || !hasAnswer;

  useEffect(() => {
    onResolvedChange(resolved);
  }, [onResolvedChange, resolved]);

  const answer = language === 'mr' ? (step.answerMr ?? step.answerEn) : step.answerEn;

  const size = useMemo(
    () => (step.items.length > CROWDED ? Sizes.tapObjectSmall : Sizes.tapObject),
    [step.items.length],
  );

  function handlePress(item: LessonStepItem) {
    if (item.isCorrect) {
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
      setFoundIt(true);
      if (answer) void speak(answer, language);
      return;
    }

    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    }
    // Bumping the token replays the nudge even on a repeated wrong tap.
    setWrongToken((previous) => ({ ...previous, [item.id]: (previous[item.id] ?? 0) + 1 }));
    void speak(RETRY[language], language);
  }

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
            touched={foundIt && item.isCorrect}
            shakeToken={wrongToken[item.id] ?? 0}
            onPress={() => handlePress(item)}
          />
        ))}
      </View>

      {foundIt ? (
        <Appear offset={10}>
          <View style={styles.feedback}>
            <Text style={styles.celebrate}>⭐</Text>
            <Text style={[styles.praise, { color: success }]}>{PRAISE[language]}</Text>
            {answer ? <Text style={[styles.answer, { color: star }]}>{answer}</Text> : null}
          </View>
        </Appear>
      ) : Object.keys(wrongToken).length > 0 ? (
        // `muted`, never `danger`. Nothing here should read as an error.
        <Text style={[styles.retry, { color: muted }]}>🙂 {RETRY[language]}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', gap: Spacing.xl },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: Spacing.md },
  feedback: { alignItems: 'center', gap: Spacing.xs },
  // No fontFamily on emoji.
  celebrate: { fontSize: 40, lineHeight: 50 },
  praise: { fontSize: FontSizes.display, fontFamily: Fonts.bold },
  answer: { fontSize: FontSizes.small, fontFamily: Fonts.medium, textAlign: 'center' },
  retry: { fontSize: FontSizes.body, fontFamily: Fonts.medium, textAlign: 'center' },
});
