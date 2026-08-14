import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Appear } from '@/components/ui/appear';
import { ConfirmSheet } from '@/components/ui/form-sheet';
import { ErrorView } from '@/components/ui/error-view';
import { Icon } from '@/components/ui/icon';
import { Loading } from '@/components/ui/loading';
import { Panel } from '@/components/ui/panel';
import { PressableScale } from '@/components/ui/pressable-scale';
import { UnitStar } from '@/components/ui/unit-card';
import { accentFor, Fonts, FontSizes, MIN_TOUCH_TARGET, Radius, Sizes, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api, ApiError } from '@/lib/api';
import type { AdminTestDetail } from '@/lib/types';

/**
 * The admin's view of a test: every question with its options, the correct
 * answer marked and each explanation shown inline — no interactive submit,
 * because that flow belongs to students. Edit/delete from the header.
 */
export default function TestScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();

  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const iconColor = useThemeColor({}, 'icon');
  const surface = useThemeColor({}, 'surface');
  const tint = useThemeColor({}, 'tint');
  const success = useThemeColor({}, 'success');
  const danger = useThemeColor({}, 'danger');

  const fetcher = useCallback((signal: AbortSignal) => api.getAdminTestDetail(id, { signal }), [id]);
  const { data: test, loading, error, refetch, refreshing } = useApi<AdminTestDetail>(fetcher, { enabled: !!id });

  // Returning from the test/question editors must show the saved state.
  useFocusEffect(useCallback(() => { refetch(); }, [refetch]));

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (loading) return <Loading label="Loading test…" />;
  if (error || !test) return <ErrorView message={error ?? 'Test unavailable.'} onRetry={() => refetch()} />;

  async function handleDelete() {
    setDeleteError(null);
    try {
      await api.deleteTest(test!.id);
      router.back();
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.message : 'Could not delete the test.');
    }
  }

  return (
    <>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: Spacing.lg, paddingBottom: insets.bottom + Spacing.xxl }}
        showsVerticalScrollIndicator={false}>
        <View style={[styles.topBar, { paddingTop: insets.top + Spacing.sm }]}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/content'))}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.back}>
            <Icon name="arrow-left" size={22} color={text} strokeWidth={2.2} />
          </Pressable>
          <Text style={[styles.screenTitle, { color: accentFor(test.id).solid }]} numberOfLines={2}>
            {test.title}
          </Text>
          <PressableScale
            onPress={() => router.push(`/edit-test?id=${test.id}`)}
            scaleTo={0.9}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel="Edit test"
            style={styles.back}>
            <Icon name="pencil" size={18} color={text} strokeWidth={2.2} />
          </PressableScale>
          <PressableScale
            onPress={() => { setConfirmOpen(true); setDeleteError(null); }}
            scaleTo={0.9}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel="Delete test"
            style={styles.back}>
            <Icon name="trash" size={18} color={danger} strokeWidth={2.2} />
          </PressableScale>
        </View>

        <ThemedText style={styles.meta}>
          {test.questions.length} {test.questions.length === 1 ? 'question' : 'questions'}
        </ThemedText>

        {test.questions.length === 0 ? (
          <Panel style={styles.questionPanel}>
            <ThemedText style={styles.emptyHint}>No questions yet. Use Edit test to add some.</ThemedText>
          </Panel>
        ) : (
          test.questions.map((question, qi) => (
            <Appear key={question.id} delay={Math.min(qi, 8) * 45}>
              <Panel style={styles.questionPanel}>
                <ThemedText type="defaultSemiBold" style={styles.questionText}>
                  {qi + 1}. {question.question}
                </ThemedText>
                {question.options.map((option) => (
                  <View
                    key={option.id}
                    style={[
                      styles.option,
                      {
                        borderColor: option.isCorrect ? success : 'transparent',
                        backgroundColor: option.isCorrect ? surface : 'transparent',
                      },
                    ]}>
                    <Text style={[styles.optionText, { color: option.isCorrect ? success : text }]}>
                      {option.optionText}
                    </Text>
                    {option.isCorrect ? (
                      <Icon name="check-circle" size={20} color={success} />
                    ) : null}
                  </View>
                ))}
                {question.explanation ? (
                  <View style={[styles.explanationWrap, { backgroundColor: surface }]}>
                    <ThemedText style={styles.explanationLabel}>Explanation</ThemedText>
                    <ThemedText style={styles.explanation}>{question.explanation}</ThemedText>
                  </View>
                ) : null}
              </Panel>
            </Appear>
          ))
        )}
      </ScrollView>

      <ConfirmSheet
        open={confirmOpen}
        title={`Delete "${test.title}"?`}
        message={deleteError ?? 'This deletes the test with all its questions and options.'}
        onConfirm={handleDelete}
        onClose={() => setConfirmOpen(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  back: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  screenTitle: {
    flex: 1,
    fontSize: FontSizes.subtitle,
    lineHeight: 26,
    fontFamily: Fonts.bold,
    textAlign: 'center',
  },
  meta: { opacity: 0.6, fontSize: FontSizes.caption, marginBottom: Spacing.lg },
  questionPanel: { marginBottom: Spacing.lg },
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
    overflow: 'hidden',
  },
  optionText: { flex: 1, fontFamily: Fonts.regular },
  explanationWrap: {
    marginTop: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  explanationLabel: {
    fontFamily: Fonts.semibold,
    marginBottom: Spacing.xs,
    fontSize: FontSizes.caption,
    opacity: 0.8,
  },
  explanation: { opacity: 0.8, fontSize: FontSizes.small, lineHeight: 20 },
  emptyHint: { opacity: 0.7 },
});
