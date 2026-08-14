import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { ErrorView } from '@/components/ui/error-view';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Loading } from '@/components/ui/loading';
import { Panel } from '@/components/ui/panel';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Fonts, FontSizes, MIN_TOUCH_TARGET, Radius, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api, ApiError } from '@/lib/api';
import type { AdminTestDetail } from '@/lib/types';

interface OptionRow {
  id?: string;
  text: string;
  isCorrect: boolean;
}

/**
 * One question of a test: the prompt, an optional explanation shown after
 * grading, and its options — one marked correct. Saving diffs the options
 * against the server (create new, update changed, delete removed).
 */
export default function EditQuestionScreen() {
  const { testId, questionId } = useLocalSearchParams<{ testId: string; questionId?: string }>();
  const editing = !!questionId;

  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const tint = useThemeColor({}, 'tint');
  const iconColor = useThemeColor({}, 'icon');
  const danger = useThemeColor({}, 'danger');

  const fetcher = useCallback(
    (signal: AbortSignal) => api.getAdminTestDetail(testId, { signal }),
    [testId],
  );
  const { data: test, loading, error, refetch } = useApi<AdminTestDetail>(fetcher, { enabled: !!testId });

  const [question, setQuestion] = useState('');
  const [explanation, setExplanation] = useState('');
  const [options, setOptions] = useState<OptionRow[]>([
    { text: '', isCorrect: true },
    { text: '', isCorrect: false },
  ]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | null>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // There is no single-question read, so the question is found within its test.
  useEffect(() => {
    if (!test || !questionId) return;
    const found = test.questions.find((row) => row.id === questionId);
    if (!found) return;
    setQuestion(found.question);
    setExplanation(found.explanation ?? '');
    setOptions(
      found.options.map((option) => ({ id: option.id, text: option.optionText, isCorrect: option.isCorrect })),
    );
  }, [test, questionId]);

  function setCorrect(index: number) {
    setOptions((rows) => rows.map((row, i) => ({ ...row, isCorrect: i === index })));
  }

  function validate(): boolean {
    const errors: Record<string, string | null> = {};
    if (!question.trim()) errors.question = 'Enter the question.';
    const filled = options.filter((row) => row.text.trim());
    if (options.length < 2) errors.options = 'Add at least two options.';
    else if (filled.length !== options.length) errors.options = 'Every option needs text.';
    else if (options.filter((row) => row.isCorrect).length !== 1) errors.options = 'Mark exactly one option as correct.';
    setFieldErrors(errors);
    return Object.values(errors).every((value) => !value);
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    setFormError(null);
    try {
      let questionRowId = questionId as string;
      if (editing) {
        await api.updateQuestion(questionRowId, {
          question: question.trim(),
          explanation: explanation.trim() || null,
        });
      } else {
        const created = await api.createQuestion({
          testId,
          question: question.trim(),
          explanation: explanation.trim() || null,
        });
        questionRowId = created.id;
      }

      // Diff options against the server rows.
      const serverOptions = test?.questions.find((row) => row.id === questionId)?.options ?? [];
      const keptIds = new Set(options.filter((row) => row.id).map((row) => row.id as string));
      for (const server of serverOptions) {
        if (!keptIds.has(server.id)) await api.deleteOption(server.id);
      }
      for (const row of options) {
        if (row.id) {
          const server = serverOptions.find((serverRow) => serverRow.id === row.id);
          if (server?.optionText !== row.text.trim() || server.isCorrect !== row.isCorrect) {
            await api.updateOption(row.id, { optionText: row.text.trim(), isCorrect: row.isCorrect });
          }
        } else {
          await api.createOption({
            questionId: questionRowId,
            optionText: row.text.trim(),
            isCorrect: row.isCorrect,
          });
        }
      }

      router.back();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Could not save the question.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading label="Loading question…" />;
  if (error) {
    return <ErrorView message={error} onRetry={() => refetch()} />;
  }

  return (
    <Screen>
      <ScreenHeader
        title={editing ? 'Edit question' : 'Add question'}
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/content'))}
      />

      <View style={styles.body}>
        <Panel title="Question">
          <Input
            label="Question"
            value={question}
            onChangeText={setQuestion}
            error={fieldErrors.question}
            multiline
            placeholder="e.g. Which letter says “mmm”?"
            autoCapitalize="sentences"
            style={styles.multilineInput}
          />
          <Input
            label="Explanation (shown after grading)"
            value={explanation}
            onChangeText={setExplanation}
            multiline
            placeholder="Optional. Shown when the student submits the test."
            autoCapitalize="sentences"
            style={[styles.multilineInput, styles.fieldGap]}
          />
        </Panel>

        <Panel title="Options" subtitle="Tap the circle to mark the correct answer">
          {fieldErrors.options ? (
            <Text style={[styles.optionsError, { color: danger }]}>{fieldErrors.options}</Text>
          ) : null}
          <View style={styles.optionList}>
            {options.map((row, index) => (
              <View key={row.id ?? `option-${index}`} style={styles.optionRow}>
                <Pressable
                  onPress={() => setCorrect(index)}
                  hitSlop={8}
                  accessibilityRole="radio"
                  accessibilityLabel={`Option ${index + 1}${row.isCorrect ? ', correct answer' : ''}`}
                  accessibilityState={{ selected: row.isCorrect }}
                  style={styles.radio}>
                  <View
                    style={[
                      styles.radioRing,
                      { borderColor: row.isCorrect ? tint : iconColor },
                    ]}>
                    {row.isCorrect ? <View style={[styles.radioFill, { backgroundColor: tint }]} /> : null}
                  </View>
                </Pressable>
                <Input
                  value={row.text}
                  onChangeText={(value) =>
                    setOptions((rows) => rows.map((r, i) => (i === index ? { ...r, text: value } : r)))
                  }
                  placeholder={`Option ${index + 1}`}
                  autoCapitalize="sentences"
                  style={styles.optionInput}
                />
                {options.length > 2 ? (
                  <Pressable
                    onPress={() =>
                      setOptions((rows) => {
                        const next = rows.filter((_, i) => i !== index);
                        // Deleting the correct option leaves none marked — move
                        // the mark to the first option so the invariant holds.
                        if (row.isCorrect && next.length > 0 && !next.some((r) => r.isCorrect)) {
                          next[0] = { ...next[0], isCorrect: true };
                        }
                        return next;
                      })
                    }
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Remove option"
                    style={styles.optionRemove}>
                    <Icon name="x" size={18} color={danger} strokeWidth={2.2} />
                  </Pressable>
                ) : null}
              </View>
            ))}
          </View>
          <Button
            title="Add option"
            icon="plus"
            variant="secondary"
            size="sm"
            onPress={() => setOptions((rows) => [...rows, { text: '', isCorrect: false }])}
            style={styles.panelButton}
          />
        </Panel>

        {formError ? <Text style={[styles.formError, { color: danger }]}>{formError}</Text> : null}

        <Button
          title={editing ? 'Save changes' : 'Create question'}
          icon="check"
          loading={saving}
          onPress={handleSave}
          fullWidth
        />
        <Text style={[styles.hint, { color: muted }]}>
          {editing ? '' : 'The question is added to the test; set its options above before saving.'}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.xl,
    gap: Spacing.lg,
  },
  multilineInput: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: Spacing.md,
  },
  fieldGap: {
    marginTop: Spacing.lg,
  },
  optionsError: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
    marginBottom: Spacing.md,
  },
  optionList: {
    gap: Spacing.md,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  radio: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioRing: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  radioFill: {
    width: 11,
    height: 11,
    borderRadius: 6,
  },
  optionInput: {
    flex: 1,
  },
  optionRemove: {
    width: 40,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  panelButton: {
    alignSelf: 'flex-start',
    marginTop: Spacing.md,
  },
  formError: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
    textAlign: 'center',
  },
  hint: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.regular,
    textAlign: 'center',
    lineHeight: 18,
  },
});
