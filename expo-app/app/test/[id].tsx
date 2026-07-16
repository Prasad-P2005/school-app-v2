import * as Haptics from 'expo-haptics';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ErrorView } from '@/components/ui/error-view';
import { Icon } from '@/components/ui/icon';
import { Loading } from '@/components/ui/loading';
import { ProgressBar } from '@/components/ui/progress-bar';
import { MIN_TOUCH_TARGET, Radius, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api, ApiError } from '@/lib/api';
import type { AnswerInput, TestDetail, TestQuestion, TestSubmission } from '@/lib/types';

/** Append an alpha channel to a #rrggbb colour (RN supports #rrggbbaa). */
function alpha(hex: string, a: number): string {
  const value = Math.round(Math.max(0, Math.min(1, a)) * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex}${value}`;
}

export default function TestScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tint = useThemeColor({}, 'tint');
  const icon = useThemeColor({}, 'icon');
  const danger = useThemeColor({}, 'danger');
  const success = useThemeColor({}, 'success');
  const surface = useThemeColor({}, 'surface');
  const insets = useSafeAreaInsets();

  const fetcher = useCallback((signal: AbortSignal) => api.getTestDetail(id, { signal }), [id]);
  const { data: test, loading, error, refreshing, refetch } = useApi<TestDetail>(fetcher, { enabled: !!id });

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<TestSubmission | null>(null);

  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);
  const total = test?.questions.length ?? 0;

  function selectOption(questionId: string, optionId: string) {
    if (result) return;
    Haptics.selectionAsync();
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  }

  async function handleSubmit() {
    if (!test) return;
    if (answeredCount < test.questions.length) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert('Answer all questions', `You have answered ${answeredCount} of ${test.questions.length}.`);
      return;
    }
    const payload: AnswerInput[] = test.questions.map((q) => ({ questionId: q.id, optionId: answers[q.id] }));
    setSubmitting(true);
    try {
      const submission = await api.submitTest(test.id, payload);
      setResult(submission);
      const passed = submission.total > 0 && submission.score / submission.total >= 0.5;
      Haptics.notificationAsync(
        passed ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error,
      );
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Submission failed', err instanceof ApiError ? err.message : 'Could not submit your test.');
    } finally {
      setSubmitting(false);
    }
  }

  function retake() {
    setAnswers({});
    setResult(null);
  }

  if (loading) return <Loading label="Loading test…" />;
  if (error || !test) return <ErrorView message={error ?? 'Test unavailable.'} onRetry={() => refetch()} />;

  const pct = result && result.total > 0 ? Math.round((result.score / result.total) * 100) : 0;
  const passed = pct >= 50;

  return (
    <FlatList
      data={test.questions}
      keyExtractor={(q) => q.id}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.xxl }]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setAnswers({});
            setResult(null);
            refetch(true);
          }}
          tintColor={tint}
          colors={[tint]}
        />
      }
      ListHeaderComponent={
        <View>
          <View style={styles.header}>
            <ThemedText type="title">{test.title}</ThemedText>
            {!result ? (
              <>
                <ThemedText style={styles.meta}>
                  {answeredCount} of {total} answered
                </ThemedText>
                <ProgressBar progress={total ? answeredCount / total : 0} style={styles.progress} />
              </>
            ) : null}
          </View>

          {result ? (
            <Animated.View entering={FadeInDown.springify().damping(16)}>
              <Card
                background={alpha(passed ? success : danger, 0.1)}
                elevated={false}
                style={styles.scoreCard}>
                <View style={styles.scoreRow}>
                  <View style={[styles.scoreIcon, { backgroundColor: passed ? success : danger }]}>
                    <Icon name={passed ? 'check' : 'x'} size={26} color="#ffffff" strokeWidth={3} />
                  </View>
                  <View style={styles.scoreText}>
                    <ThemedText type="title" style={{ color: passed ? success : danger }}>
                      {result.score} / {result.total}
                    </ThemedText>
                    <ThemedText style={styles.scoreHint}>
                      {pct}% correct · {passed ? 'Nice work!' : 'Keep practising'}
                    </ThemedText>
                  </View>
                </View>
                <ProgressBar
                  progress={result.total ? result.score / result.total : 0}
                  color={passed ? success : danger}
                  trackColor={alpha(passed ? success : danger, 0.18)}
                  style={styles.progress}
                />
              </Card>
            </Animated.View>
          ) : null}
        </View>
      }
      renderItem={({ item: q, index: qi }) => (
        <Animated.View entering={FadeInDown.delay(Math.min(qi, 8) * 45).springify().damping(18)}>
          <QuestionCard
            question={q}
            index={qi}
            selectedId={answers[q.id]}
            result={result}
            onSelect={selectOption}
            colors={{ tint, icon, danger, success, surface }}
          />
        </Animated.View>
      )}
      ListFooterComponent={
        result ? (
          <Button title="Retake test" variant="secondary" icon="refresh" onPress={retake} style={styles.actionBtn} />
        ) : (
          <Button title="Submit test" icon="check" loading={submitting} onPress={handleSubmit} style={styles.actionBtn} />
        )
      }
    />
  );
}

interface QuestionCardProps {
  question: TestQuestion;
  index: number;
  selectedId: string | undefined;
  result: TestSubmission | null;
  onSelect: (questionId: string, optionId: string) => void;
  colors: { tint: string; icon: string; danger: string; success: string; surface: string };
}

function QuestionCard({ question, index, selectedId, result, onSelect, colors }: QuestionCardProps) {
  const { tint, icon, danger, success, surface } = colors;
  const r = result?.results.find((x) => x.questionId === question.id);
  const graded = !!result;

  return (
    <Card>
      <ThemedText type="defaultSemiBold" style={styles.questionText}>
        {index + 1}. {question.question}
      </ThemedText>
      <View accessibilityRole="radiogroup">
        {question.options.map((opt) => {
          const selected = selectedId === opt.id;
          const isCorrectAnswer = r?.correctOptionId === opt.id;
          const isWrongSelection = !!r && selected && !isCorrectAnswer;

          let borderColor = 'transparent';
          let bg = surface;
          let accent = icon;
          if (graded) {
            if (isCorrectAnswer) {
              borderColor = success;
              bg = alpha(success, 0.12);
              accent = success;
            } else if (isWrongSelection) {
              borderColor = danger;
              bg = alpha(danger, 0.12);
              accent = danger;
            }
          } else if (selected) {
            borderColor = tint;
            bg = alpha(tint, 0.1);
            accent = tint;
          }

          let stateLabel = '';
          if (graded && isCorrectAnswer) stateLabel = ', correct answer';
          else if (isWrongSelection) stateLabel = ', your answer, incorrect';
          else if (selected) stateLabel = ', selected';

          const active = selected || isCorrectAnswer;

          return (
            <Pressable
              key={opt.id}
              onPress={() => onSelect(question.id, opt.id)}
              disabled={graded}
              hitSlop={4}
              accessibilityRole="radio"
              accessibilityLabel={`${opt.optionText}${stateLabel}`}
              accessibilityState={{ checked: selected, disabled: graded }}
              style={({ pressed }) => [
                styles.option,
                { borderColor, backgroundColor: bg, opacity: pressed && !graded ? 0.75 : 1 },
              ]}>
              <View style={[styles.radio, { borderColor: active ? accent : icon }]}>
                {active ? <View style={[styles.radioFill, { backgroundColor: accent }]} /> : null}
              </View>
              <ThemedText style={styles.optionText}>{opt.optionText}</ThemedText>
              {graded && isCorrectAnswer ? (
                <Icon name="check-circle" size={20} color={success} />
              ) : isWrongSelection ? (
                <Icon name="x-circle" size={20} color={danger} />
              ) : null}
            </Pressable>
          );
        })}
      </View>
      {r && r.explanation ? (
        <Animated.View
          entering={FadeIn.duration(300)}
          style={[styles.explanationWrap, { backgroundColor: surface }]}>
          <ThemedText style={styles.explanationLabel}>Explanation</ThemedText>
          <ThemedText style={styles.explanation}>{r.explanation}</ThemedText>
        </Animated.View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.lg, flexGrow: 1 },
  header: { marginBottom: Spacing.md, gap: Spacing.sm },
  meta: { opacity: 0.6, fontSize: 13 },
  progress: { marginTop: Spacing.xs },
  scoreCard: { marginBottom: Spacing.lg, gap: Spacing.md },
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  scoreIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreText: { flex: 1, gap: 2 },
  scoreHint: { opacity: 0.7 },
  questionText: { marginBottom: Spacing.md, lineHeight: 24 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1.5,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.sm,
  },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioFill: { width: 11, height: 11, borderRadius: 6 },
  optionText: { flex: 1 },
  explanationWrap: {
    marginTop: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  explanationLabel: { fontWeight: '600', marginBottom: Spacing.xs, fontSize: 13, opacity: 0.8 },
  explanation: { opacity: 0.8, fontSize: 14, lineHeight: 20 },
  actionBtn: { marginTop: Spacing.sm },
});
