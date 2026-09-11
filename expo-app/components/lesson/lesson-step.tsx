import { StyleSheet, Text, View } from 'react-native';

import { accentSurface, Fonts, FontSizes, Radius, Spacing, type Accent } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { LessonLanguage } from '@/lib/lesson-language';
import type { LessonStep } from '@/lib/types';
import { IntroStep } from './intro-step';
import { ModeChip } from './mode-chip';
import { QuizStep } from './quiz-step';
import { SumStep } from './sum-step';
import { TapStep } from './tap-step';

interface LessonStepViewProps {
  step: LessonStep;
  accent: Accent;
  language: LessonLanguage;
  /** Tells the lesson screen whether Next may go live. */
  onResolvedChange: (resolved: boolean) => void;
}

/**
 * One interactive page: the mode chip, the prompt, the hint, then whichever of
 * the four screens the step's `kind` names.
 *
 * The chip is here rather than inside each screen so all four carry the client's
 * five modes identically, and so a new kind cannot forget one.
 */
export function LessonStepView({ step, accent, language, onResolvedChange }: LessonStepViewProps) {
  const scheme = useColorScheme();
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');

  const prompt = language === 'mr' ? (step.promptMr ?? step.promptEn) : step.promptEn;
  const hint = language === 'mr' ? (step.hintMr ?? step.hintEn) : step.hintEn;
  const hasPicture = !!step.glyph || !!step.imageUrl || step.items.length > 0;

  const inner = { step, accent, language, onResolvedChange };

  return (
    <View style={[styles.card, { backgroundColor: accentSurface(accent, scheme) }]}>
      <ModeChip kind={step.kind} hasPicture={hasPicture} />

      <Text style={[styles.prompt, { color: text }]}>{prompt}</Text>
      {hint ? <Text style={[styles.hint, { color: muted }]}>{hint}</Text> : null}

      {step.kind === 'intro' ? <IntroStep {...inner} /> : null}
      {step.kind === 'tap' ? <TapStep {...inner} /> : null}
      {step.kind === 'sum' ? <SumStep {...inner} /> : null}
      {step.kind === 'quiz' ? <QuizStep {...inner} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.md,
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.xl,
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
    marginTop: Spacing.lg,
  },
  prompt: {
    fontSize: FontSizes.display,
    lineHeight: 32,
    fontFamily: Fonts.bold,
    textAlign: 'center',
  },
  hint: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
});
