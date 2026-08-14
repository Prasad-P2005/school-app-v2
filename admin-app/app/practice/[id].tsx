import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ConfirmSheet, FormSheet } from '@/components/ui/form-sheet';
import { ErrorView } from '@/components/ui/error-view';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Loading } from '@/components/ui/loading';
import { Panel } from '@/components/ui/panel';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { accentFor, Fonts, FontSizes, MIN_TOUCH_TARGET, Radius, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api, ApiError } from '@/lib/api';
import type { PracticeDetail } from '@/lib/types';

/** The student preview of a practice exercise, with edit and delete actions. */
export default function PracticeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const iconColor = useThemeColor({}, 'icon');
  const danger = useThemeColor({}, 'danger');

  const fetcher = useCallback((signal: AbortSignal) => api.getAdminPracticeDetail(id, { signal }), [id]);
  const { data: practice, loading, error, refreshing, refetch } = useApi<PracticeDetail>(fetcher, {
    enabled: !!id,
  });

  const [sheetOpen, setSheetOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (loading) return <Loading label="Loading practice…" />;
  if (error || !practice) {
    return <ErrorView message={error ?? 'Practice unavailable.'} onRetry={() => refetch()} />;
  }

  function openEdit() {
    setTitle(practice?.title ?? '');
    setInstructions('');
    setFieldError(null);
    setFormError(null);
    setSheetOpen(true);
  }

  async function handleSave() {
    if (!practice) return;
    const trimmed = title.trim();
    if (!trimmed) {
      setFieldError('Enter a title.');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await api.updatePractice(practice.id, {
        title: trimmed,
        instructions: instructions.trim() || undefined,
      });
      setSheetOpen(false);
      refetch();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Could not save the practice.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!practice) return;
    setDeleteError(null);
    try {
      await api.deletePractice(practice.id);
      router.back();
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.message : 'Could not delete the practice.');
    }
  }

  return (
    <>
      <Screen bleed refreshing={refreshing} onRefresh={() => refetch(true)}>
        <ScreenHeader
          title={practice.title}
          titleColor={accentFor(practice.id).solid}
          onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/content'))}
          trailing={
            <View style={styles.trailingRow}>
              <PressableScale
                onPress={openEdit}
                scaleTo={0.9}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel="Edit practice"
                style={styles.trailingButton}>
                <Icon name="pencil" size={18} color={iconColor} strokeWidth={2} />
              </PressableScale>
              <PressableScale
                onPress={() => { setConfirmOpen(true); setDeleteError(null); }}
                scaleTo={0.9}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel="Delete practice"
                style={styles.trailingButton}>
                <Icon name="trash" size={18} color={danger} strokeWidth={2} />
              </PressableScale>
            </View>
          }
        />

        <View style={styles.body}>
          <Panel title="Instructions">
            {practice.instructions ? (
              <Text style={[styles.instructions, { color: text }]}>{practice.instructions}</Text>
            ) : (
              <Text style={[styles.instructions, { color: muted }]}>
                No instructions provided for this practice.
              </Text>
            )}
          </Panel>
        </View>
      </Screen>

      <FormSheet
        open={sheetOpen}
        title="Edit practice"
        submitting={saving}
        error={formError}
        onSubmit={handleSave}
        onClose={() => setSheetOpen(false)}>
        <Input
          label="Title"
          value={title}
          onChangeText={(value) => { setTitle(value); setFieldError(null); }}
          error={fieldError}
          autoCapitalize="sentences"
        />
        <Input
          label="Instructions"
          value={instructions}
          onChangeText={setInstructions}
          placeholder="Leave empty to keep the current instructions"
          multiline
          style={styles.fieldGap}
        />
      </FormSheet>

      <ConfirmSheet
        open={confirmOpen}
        title={`Delete "${practice.title}"?`}
        message={deleteError ?? 'This removes the practice exercise from its unit.'}
        onConfirm={handleDelete}
        onClose={() => setConfirmOpen(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
  },
  trailingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  trailingButton: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  instructions: {
    fontSize: FontSizes.body,
    lineHeight: 26,
    fontFamily: Fonts.regular,
  },
  fieldGap: {
    marginTop: Spacing.lg,
  },
});
