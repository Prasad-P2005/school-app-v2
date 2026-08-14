import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Appear } from '@/components/ui/appear';
import { Button } from '@/components/ui/button';
import { ConfirmSheet } from '@/components/ui/form-sheet';
import { ErrorView } from '@/components/ui/error-view';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Loading } from '@/components/ui/loading';
import { Panel } from '@/components/ui/panel';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Fonts, FontSizes, MIN_TOUCH_TARGET, Radius, Sizes, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api, ApiError } from '@/lib/api';
import type { AdminTestDetail } from '@/lib/types';

/**
 * Test editor: rename the test and manage its questions. Question content is
 * edited on the dedicated question screen; here rows link out to it, per the
 * app's convention of dedicated screens over inline editing.
 */
export default function EditTestScreen() {
  const { id, chapterId } = useLocalSearchParams<{ id?: string; chapterId?: string }>();
  const editing = !!id;

  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const border = useThemeColor({}, 'border');
  const iconColor = useThemeColor({}, 'icon');
  const danger = useThemeColor({}, 'danger');

  const fetcher = useCallback(
    (signal: AbortSignal) => api.getAdminTestDetail(id as string, { signal }),
    [id],
  );
  const { data: test, loading, error, refetch } = useApi<AdminTestDetail>(fetcher, { enabled: editing });

  // Returning from the question editor must refresh the questions list.
  useFocusEffect(useCallback(() => { refetch(); }, [refetch]));

  const [title, setTitle] = useState('');
  const [titleError, setTitleError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Once the test loads, seed the title field.
  useEffect(() => {
    if (test) setTitle(test.title);
  }, [test]);

  async function handleSave() {
    const trimmed = title.trim();
    if (!trimmed) {
      setTitleError('Enter a test title.');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      if (editing) {
        await api.updateTest(id as string, { title: trimmed });
      } else {
        await api.createTest({ chapterId: chapterId as string, title: trimmed });
      }
      router.back();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Could not save the test.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteQuestion() {
    if (!deleting) return;
    setDeleteError(null);
    try {
      await api.deleteQuestion(deleting);
      setDeleting(null);
      refetch();
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.message : 'Could not delete the question.');
    }
  }

  if (editing && loading) return <Loading label="Loading test…" />;
  if (editing && error) {
    return <ErrorView message={error} onRetry={() => refetch()} />;
  }

  const questions = test?.questions ?? [];

  return (
    <>
      <Screen>
        <ScreenHeader
          title={editing ? 'Edit test' : 'Add test'}
          onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/content'))}
        />

        <View style={styles.body}>
          <Panel title="Test">
            <Input
              label="Title"
              value={title}
              onChangeText={(value) => { setTitle(value); setTitleError(null); }}
              error={titleError}
              autoCapitalize="sentences"
              placeholder="e.g. Unit 1 review quiz"
            />
          </Panel>

          {editing ? (
            <Panel title="Questions" subtitle={`${questions.length} ${questions.length === 1 ? 'question' : 'questions'}`} flush>
              {questions.length === 0 ? (
                <Text style={[styles.panelEmpty, { color: muted }]}>No questions yet.</Text>
              ) : (
                questions.map((question, index) => (
                  <Appear key={question.id} offset={0}>
                    <View
                      style={[
                        styles.row,
                        index === 0 ? null : { borderTopColor: border, borderTopWidth: Sizes.fieldBorder },
                      ]}>
                      <View style={styles.rowText}>
                        <Text style={[styles.rowTitle, { color: text }]} numberOfLines={2}>
                          {index + 1}. {question.question}
                        </Text>
                        <Text style={[styles.rowMeta, { color: muted }]} numberOfLines={1}>
                          {question.options.length} options
                          {question.options.some((option) => option.isCorrect) ? '' : ' · no correct answer set'}
                        </Text>
                      </View>
                      <PressableScale
                        onPress={() => router.push(`/edit-question?testId=${id}&questionId=${question.id}`)}
                        scaleTo={0.9}
                        hitSlop={6}
                        accessibilityRole="button"
                        accessibilityLabel="Edit question"
                        style={styles.rowButton}>
                        <Icon name="pencil" size={17} color={iconColor} strokeWidth={2} />
                      </PressableScale>
                      <PressableScale
                        onPress={() => { setDeleting(question.id); setDeleteError(null); }}
                        scaleTo={0.9}
                        hitSlop={6}
                        accessibilityRole="button"
                        accessibilityLabel="Delete question"
                        style={styles.rowButton}>
                        <Icon name="trash" size={17} color={danger} strokeWidth={2} />
                      </PressableScale>
                    </View>
                  </Appear>
                ))
              )}
              <View style={styles.panelActionRow}>
                <Button
                  title="Add question"
                  icon="plus"
                  size="sm"
                  onPress={() => router.push(`/edit-question?testId=${id}`)}
                />
              </View>
            </Panel>
          ) : null}

          {formError ? <Text style={[styles.formError, { color: danger }]}>{formError}</Text> : null}

          <Button
            title={editing ? 'Save changes' : 'Create test'}
            icon="check"
            loading={saving}
            onPress={handleSave}
            fullWidth
          />
          {editing ? (
            <Button
              title="Preview as student"
              variant="secondary"
              icon="eye"
              onPress={() => router.replace(`/test/${id}`)}
              fullWidth
            />
          ) : null}
        </View>
      </Screen>

      <ConfirmSheet
        open={!!deleting}
        title="Delete question?"
        message={deleteError ?? 'This deletes the question with all its options.'}
        onConfirm={handleDeleteQuestion}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.xl,
    gap: Spacing.lg,
  },
  panelEmpty: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: FontSizes.small,
    lineHeight: 20,
    fontFamily: Fonts.semibold,
  },
  rowMeta: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.regular,
  },
  rowButton: {
    width: 40,
    height: MIN_TOUCH_TARGET,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  panelActionRow: {
    padding: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  formError: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
    textAlign: 'center',
  },
});
