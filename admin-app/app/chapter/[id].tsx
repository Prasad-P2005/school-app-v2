import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { CollapsibleSection } from '@/components/ui/collapsible-section';
import { ConfirmSheet, FormSheet } from '@/components/ui/form-sheet';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorView } from '@/components/ui/error-view';
import { Icon, type IconName } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Loading } from '@/components/ui/loading';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { TopicAccordionItem } from '@/components/ui/topic-accordion-item';
import { UnitStar } from '@/components/ui/unit-card';
import { accentFor, Fonts, FontSizes, MIN_TOUCH_TARGET, Radius, Sizes, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api, ApiError } from '@/lib/api';
import type { ChapterDetail, PracticeSummary, TestSummary } from '@/lib/types';

type TestOrPractice = TestSummary | PracticeSummary;

/**
 * One unit's contents in the student app's design — the topics accordion, the
 * tests and practice panels — with add/edit/delete affordances for everything.
 */
export default function ChapterDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const border = useThemeColor({}, 'border');
  const iconColor = useThemeColor({}, 'icon');
  const danger = useThemeColor({}, 'danger');

  const fetcher = useCallback((signal: AbortSignal) => api.getAdminChapterDetail(id, { signal }), [id]);
  const { data: chapter, loading, error, refreshing, refetch } = useApi<ChapterDetail>(fetcher, {
    enabled: !!id,
  });

  // Returning from a topic editor (or the topic screen's Edit action) must
  // reflect the saved changes here immediately.
  useFocusEffect(useCallback(() => { refetch(); }, [refetch]));

  // One topic open at a time — expanding another collapses the previous, same
  // as the student app's accordion.
  const [expandedTopicId, setExpandedTopicId] = useState<string | null>(null);

  const [unitSheetOpen, setUnitSheetOpen] = useState(false);
  const [unitTitle, setUnitTitle] = useState('');
  const [unitDescription, setUnitDescription] = useState('');
  const [unitOrder, setUnitOrder] = useState('');
  const [unitError, setUnitError] = useState<string | null>(null);
  const [unitFormError, setUnitFormError] = useState<string | null>(null);
  const [savingUnit, setSavingUnit] = useState(false);

  const [unitDeleteOpen, setUnitDeleteOpen] = useState(false);
  const [unitDeleteError, setUnitDeleteError] = useState<string | null>(null);

  const [sheetKind, setSheetKind] = useState<'closed' | 'test' | 'practice'>('closed');
  const [editingItem, setEditingItem] = useState<TestOrPractice | null>(null);
  const [itemTitle, setItemTitle] = useState('');
  const [itemInstructions, setItemInstructions] = useState('');
  const [itemError, setItemError] = useState<string | null>(null);
  const [itemFormError, setItemFormError] = useState<string | null>(null);
  const [savingItem, setSavingItem] = useState(false);

  const [deleting, setDeleting] = useState<{ kind: 'test' | 'practice'; item: TestOrPractice } | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (loading) return <Loading label="Loading unit…" />;
  if (error || !chapter) {
    return <ErrorView message={error ?? 'Unit unavailable.'} onRetry={() => refetch()} />;
  }

  const accent = accentFor(chapter.id);

  function openEditUnit() {
    setUnitTitle(chapter?.title ?? '');
    setUnitDescription(chapter?.description ?? '');
    setUnitOrder(String(chapter?.order ?? 1));
    setUnitError(null);
    setUnitFormError(null);
    setUnitSheetOpen(true);
  }

  async function handleUpdateUnit() {
    if (!chapter) return;
    const trimmed = unitTitle.trim();
    if (!trimmed) {
      setUnitError('Enter a unit title.');
      return;
    }
    const parsedOrder = Number(unitOrder);
    if (!Number.isInteger(parsedOrder) || parsedOrder < 1) {
      setUnitError('Order must be a positive whole number.');
      return;
    }
    setSavingUnit(true);
    setUnitFormError(null);
    try {
      await api.updateChapter(chapter.id, {
        title: trimmed,
        description: unitDescription.trim() || null,
        order: parsedOrder,
      });
      setUnitSheetOpen(false);
      refetch();
    } catch (err) {
      setUnitFormError(err instanceof ApiError ? err.message : 'Could not save the unit.');
    } finally {
      setSavingUnit(false);
    }
  }

  async function handleDeleteUnit() {
    if (!chapter) return;
    setUnitDeleteError(null);
    try {
      await api.deleteChapter(chapter.id);
      router.back();
    } catch (err) {
      setUnitDeleteError(err instanceof ApiError ? err.message : 'Could not delete the unit.');
    }
  }

  function openItemSheet(kind: 'test' | 'practice', item: TestOrPractice | null) {
    setSheetKind(kind);
    setEditingItem(item);
    setItemTitle(item?.title ?? '');
    setItemInstructions('');
    setItemError(null);
    setItemFormError(null);
  }

  async function handleSaveItem() {
    if (!chapter || sheetKind === 'closed') return;
    const trimmed = itemTitle.trim();
    if (!trimmed) {
      setItemError('Enter a title.');
      return;
    }
    setSavingItem(true);
    setItemFormError(null);
    try {
      if (sheetKind === 'test') {
        if (editingItem) await api.updateTest(editingItem.id, { title: trimmed });
        else await api.createTest({ chapterId: chapter.id, title: trimmed });
      } else {
        const instructions = itemInstructions.trim() || null;
        if (editingItem) await api.updatePractice(editingItem.id, { title: trimmed, instructions });
        else await api.createPractice({ chapterId: chapter.id, title: trimmed, instructions });
      }
      setSheetKind('closed');
      refetch();
    } catch (err) {
      setItemFormError(err instanceof ApiError ? err.message : 'Could not save.');
    } finally {
      setSavingItem(false);
    }
  }

  async function handleDeleteItem() {
    if (!deleting) return;
    setDeleteError(null);
    try {
      if (deleting.kind === 'test') await api.deleteTest(deleting.item.id);
      else await api.deletePractice(deleting.item.id);
      setDeleting(null);
      refetch();
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.message : 'Could not delete.');
    }
  }

  return (
    <>
      <Screen bleed refreshing={refreshing} onRefresh={() => refetch(true)}>
        <ScreenHeader
          title={chapter.title}
          titleColor={accent.solid}
          onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/content'))}
          trailing={
            <View style={styles.trailingRow}>
              <PressableScale
                onPress={openEditUnit}
                scaleTo={0.9}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel="Edit unit"
                style={styles.trailingButton}>
                <Icon name="pencil" size={18} color={iconColor} strokeWidth={2} />
              </PressableScale>
              <PressableScale
                onPress={() => { setUnitDeleteOpen(true); setUnitDeleteError(null); }}
                scaleTo={0.9}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel="Delete unit"
                style={styles.trailingButton}>
                <Icon name="trash" size={18} color={danger} strokeWidth={2} />
              </PressableScale>
              <UnitStar number={chapter.order} />
            </View>
          }
        />

        <View style={styles.body}>
          {chapter.description ? (
            <Text style={[styles.description, { color: muted }]}>{chapter.description}</Text>
          ) : null}

          <CollapsibleSection title="Topics" subtitle={`${chapter.topics.length} in this unit`} flush>
            {chapter.topics.length === 0 ? (
              <View style={styles.empty}>
                <EmptyState icon="file-text" title="No topics yet" hint="Add the first topic for this unit." />
              </View>
            ) : (
              chapter.topics.map((topic, index) => (
                <TopicAccordionItem
                  key={topic.id}
                  topic={topic}
                  accent={accent.solid}
                  expanded={expandedTopicId === topic.id}
                  onToggle={() =>
                    setExpandedTopicId((current) => (current === topic.id ? null : topic.id))
                  }
                  onDeleted={() => { setExpandedTopicId(null); refetch(); }}
                  divider={index === 0 ? undefined : border}
                />
              ))
            )}
            <View style={styles.panelActionRow}>
              <Button title="Add topic" icon="plus" size="sm" onPress={() => router.push(`/edit-topic?chapterId=${chapter.id}`)} />
            </View>
          </CollapsibleSection>

          <CollapsibleSection title="Tests" subtitle="Check what you remember" flush>
            {chapter.tests.length === 0 ? (
              <Text style={[styles.panelEmpty, { color: muted }]}>No tests in this unit yet.</Text>
            ) : (
              chapter.tests.map((test, index) => (
                <ManageRow
                  key={test.id}
                  icon="list"
                  color={accent.solid}
                  title={test.title}
                  meta="Quiz"
                  divider={index === 0 ? undefined : border}
                  onPress={() => router.push(`/test/${test.id}`)}
                  onEdit={() => openItemSheet('test', test)}
                  onDelete={() => { setDeleting({ kind: 'test', item: test }); setDeleteError(null); }}
                />
              ))
            )}
            <View style={styles.panelActionRow}>
              <Button title="Add test" icon="plus" size="sm" onPress={() => openItemSheet('test', null)} />
            </View>
          </CollapsibleSection>

          <CollapsibleSection title="Practice" subtitle="Try it yourself" flush>
            {chapter.practices.length === 0 ? (
              <Text style={[styles.panelEmpty, { color: muted }]}>No practice exercises in this unit yet.</Text>
            ) : (
              chapter.practices.map((practice, index) => (
                <ManageRow
                  key={practice.id}
                  icon="bulb"
                  color={accent.solid}
                  title={practice.title}
                  divider={index === 0 ? undefined : border}
                  onPress={() => router.push(`/practice/${practice.id}`)}
                  onEdit={() => openItemSheet('practice', practice)}
                  onDelete={() => { setDeleting({ kind: 'practice', item: practice }); setDeleteError(null); }}
                />
              ))
            )}
            <View style={styles.panelActionRow}>
              <Button title="Add practice" icon="plus" size="sm" onPress={() => openItemSheet('practice', null)} />
            </View>
          </CollapsibleSection>

          {chapter.topics.length === 0 && chapter.tests.length === 0 && chapter.practices.length === 0 ? (
            <Text style={[styles.description, { color: text }]}>
              This unit has no content yet.
            </Text>
          ) : null}
        </View>
      </Screen>

      <FormSheet
        open={unitSheetOpen}
        title="Edit unit"
        submitting={savingUnit}
        error={unitFormError}
        onSubmit={handleUpdateUnit}
        onClose={() => setUnitSheetOpen(false)}>
        <Input
          label="Unit title"
          value={unitTitle}
          onChangeText={(value) => { setUnitTitle(value); setUnitError(null); }}
          error={unitError}
          autoCapitalize="sentences"
        />
        <Input
          label="Description (optional)"
          value={unitDescription}
          onChangeText={setUnitDescription}
          multiline
          style={styles.fieldGap}
        />
        <Input
          label="Order"
          value={unitOrder}
          onChangeText={setUnitOrder}
          keyboardType="number-pad"
          style={styles.fieldGap}
        />
      </FormSheet>

      <ConfirmSheet
        open={unitDeleteOpen}
        title={`Delete "${chapter.title}"?`}
        message={unitDeleteError ?? 'This deletes the unit with every topic, image, video, test and practice inside it.'}
        onConfirm={handleDeleteUnit}
        onClose={() => setUnitDeleteOpen(false)}
      />

      <FormSheet
        open={sheetKind !== 'closed'}
        title={
          sheetKind === 'test'
            ? editingItem ? 'Edit test' : 'Add test'
            : editingItem ? 'Edit practice' : 'Add practice'
        }
        submitting={savingItem}
        error={itemFormError}
        onSubmit={handleSaveItem}
        onClose={() => setSheetKind('closed')}>
        <Input
          label="Title"
          value={itemTitle}
          onChangeText={(value) => { setItemTitle(value); setItemError(null); }}
          error={itemError}
          autoCapitalize="sentences"
        />
        {sheetKind === 'practice' ? (
          <Input
            label="Instructions"
            value={itemInstructions}
            onChangeText={setItemInstructions}
            placeholder={editingItem ? 'Leave empty to keep the current instructions' : 'What the student should do'}
            multiline
            style={styles.fieldGap}
          />
        ) : null}
      </FormSheet>

      <ConfirmSheet
        open={!!deleting}
        title={`Delete "${deleting?.item.title ?? ''}"?`}
        message={
          deleteError ??
          (deleting?.kind === 'test'
            ? 'This deletes the test with all its questions and options.'
            : 'This removes the practice exercise from the unit.')
        }
        onConfirm={handleDeleteItem}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}

interface ManageRowProps {
  icon: IconName;
  color: string;
  title: string;
  meta?: string;
  divider?: string;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

/** A row inside a management panel: tap to preview, pencil to edit, trash to delete. */
function ManageRow({ icon, color, title, meta, divider, onPress, onEdit, onDelete }: ManageRowProps) {
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const iconColor = useThemeColor({}, 'icon');
  const danger = useThemeColor({}, 'danger');
  const surface = useThemeColor({}, 'surface');

  return (
    <View style={divider ? { borderTopColor: divider, borderTopWidth: Sizes.fieldBorder } : null}>
      <PressableScale
        onPress={onPress}
        scaleTo={0.98}
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityHint="Opens the preview"
        style={styles.row}>
        <View style={[styles.tile, { backgroundColor: surface }]}>
          <Icon name={icon} size={18} color={color} strokeWidth={2} />
        </View>
        <View style={styles.rowText}>
          <Text style={[styles.rowTitle, { color: text }]} numberOfLines={2}>
            {title}
          </Text>
          {meta ? (
            <Text style={[styles.rowMeta, { color: muted }]} numberOfLines={1}>
              {meta}
            </Text>
          ) : null}
        </View>
        <PressableScale
          onPress={(e) => { e.stopPropagation?.(); onEdit(); }}
          scaleTo={0.9}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${title}`}
          style={styles.rowButton}>
          <Icon name="pencil" size={17} color={iconColor} strokeWidth={2} />
        </PressableScale>
        <PressableScale
          onPress={(e) => { e.stopPropagation?.(); onDelete(); }}
          scaleTo={0.9}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${title}`}
          style={styles.rowButton}>
          <Icon name="trash" size={17} color={danger} strokeWidth={2} />
        </PressableScale>
        <Icon name="chevron-right" size={18} color={iconColor} />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    gap: Spacing.lg,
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
  description: {
    fontSize: FontSizes.small,
    lineHeight: 22,
    fontFamily: Fonts.regular,
  },
  empty: {
    paddingHorizontal: Spacing.lg,
  },
  panelEmpty: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
  },
  panelActionRow: {
    padding: Spacing.lg,
    paddingTop: Spacing.sm,
    alignItems: 'flex-start',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  tile: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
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
  fieldGap: {
    marginTop: Spacing.lg,
  },
});
