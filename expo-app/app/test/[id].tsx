import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ErrorView } from '@/components/ui/error-view';
import { Loading } from '@/components/ui/loading';
import { Screen } from '@/components/ui/screen';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api, ApiError } from '@/lib/api';
import type { AnswerInput, TestDetail, TestSubmission } from '@/lib/types';

export default function TestScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tint = useThemeColor({}, 'tint');
  const icon = useThemeColor({}, 'icon');
  const danger = '#dc2626';
  const success = '#16a34a';

  const [test, setTest] = useState<TestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<TestSubmission | null>(null);

  async function load() {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      setTest(await api.getTestDetail(id));
      setAnswers({});
      setResult(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load test.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);

  function selectOption(questionId: string, optionId: string) {
    if (result) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  }

  async function handleSubmit() {
    if (!test) return;
    if (answeredCount < test.questions.length) {
      Alert.alert('Answer all questions', `You have answered ${answeredCount} of ${test.questions.length}.`);
      return;
    }
    const payload: AnswerInput[] = test.questions.map((q) => ({ questionId: q.id, optionId: answers[q.id] }));
    setSubmitting(true);
    try {
      setResult(await api.submitTest(test.id, payload));
    } catch (err) {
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
  if (error || !test) return <ErrorView message={error ?? 'Test unavailable.'} onRetry={load} />;

  return (
    <Screen>
      <View style={styles.header}>
        <ThemedText type="title">{test.title}</ThemedText>
        <ThemedText style={styles.meta}>
          {test.questions.length} questions · {answeredCount} answered
        </ThemedText>
      </View>

      {result ? (
        <Card style={[styles.scoreCard, { borderColor: `${success}55` }]}>
          <View style={styles.scoreRow}>
            <IconSymbol size={28} name="checkmark.circle.fill" color={success} />
            <ThemedText type="title" style={{ color: success }}>
              {result.score} / {result.total}
            </ThemedText>
          </View>
          <ThemedText style={styles.scoreHint}>
            {result.total > 0 ? Math.round((result.score / result.total) * 100) : 0}% correct
          </ThemedText>
        </Card>
      ) : null}

      {test.questions.map((q, qi) => {
        const r = result?.results.find((x) => x.questionId === q.id);
        return (
          <Card key={q.id}>
            <ThemedText type="defaultSemiBold" style={styles.questionText}>
              {qi + 1}. {q.question}
            </ThemedText>
            {q.options.map((opt) => {
              const selected = answers[q.id] === opt.id;
              const isCorrectAnswer = r?.correctOptionId === opt.id;
              const isWrongSelection = r && selected && !isCorrectAnswer;
              let borderColor = `${icon}33`;
              let bg = 'transparent';
              if (result) {
                if (isCorrectAnswer) { borderColor = success; bg = `${success}15`; }
                else if (isWrongSelection) { borderColor = danger; bg = `${danger}15`; }
              } else if (selected) {
                borderColor = tint; bg = `${tint}15`;
              }
              return (
                <View key={opt.id} style={[styles.option, { borderColor, backgroundColor: bg }]} onTouchEnd={() => selectOption(q.id, opt.id)}>
                  <View style={[styles.radio, { borderColor: selected || isCorrectAnswer ? borderColor : icon }]}>
                    {selected || isCorrectAnswer ? <View style={[styles.radioFill, { backgroundColor: borderColor }]} /> : null}
                  </View>
                  <ThemedText style={styles.optionText}>{opt.optionText}</ThemedText>
                  {result && isCorrectAnswer ? <IconSymbol size={18} name="checkmark.circle.fill" color={success} /> : null}
                  {result && isWrongSelection ? <IconSymbol size={18} name="xmark.circle.fill" color={danger} /> : null}
                </View>
              );
            })}
            {r && r.explanation ? (
              <View style={styles.explanationWrap}>
                <ThemedText style={styles.explanationLabel}>Explanation</ThemedText>
                <ThemedText style={styles.explanation}>{r.explanation}</ThemedText>
              </View>
            ) : null}
          </Card>
        );
      })}

      {result ? (
        <Button title="Retake test" variant="secondary" onPress={retake} style={styles.actionBtn} />
      ) : (
        <Button title="Submit test" loading={submitting} onPress={handleSubmit} style={styles.actionBtn} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: 12, gap: 4 },
  meta: { opacity: 0.6, fontSize: 13 },
  scoreCard: { borderWidth: 1, marginBottom: 16 },
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  scoreHint: { opacity: 0.7, marginTop: 4 },
  questionText: { marginBottom: 12 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 8,
  },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioFill: { width: 10, height: 10, borderRadius: 5 },
  optionText: { flex: 1 },
  explanationWrap: { marginTop: 8, paddingTop: 8, borderTopWidth: StyleSheet.hairlineWidth ? 1 : 0, borderTopColor: '#8884' },
  explanationLabel: { fontWeight: '600', marginBottom: 4, fontSize: 13, opacity: 0.8 },
  explanation: { opacity: 0.8, fontSize: 14, lineHeight: 20 },
  actionBtn: { marginTop: 8 },
});
