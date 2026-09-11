import { Image as ExpoImage } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { ConfirmSheet } from '@/components/ui/form-sheet';
import { ErrorView } from '@/components/ui/error-view';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Loading } from '@/components/ui/loading';
import { Panel } from '@/components/ui/panel';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Segmented, type SegmentedOption } from '@/components/ui/segmented';
import { Fonts, FontSizes, MIN_TOUCH_TARGET, Radius, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api, ApiError } from '@/lib/api';
import type { LessonStepKind, PickedFile, TopicDetail } from '@/lib/types';

const KIND_OPTIONS: SegmentedOption<LessonStepKind>[] = [
  { label: 'Intro', value: 'intro' },
  { label: 'Tap', value: 'tap' },
  { label: 'Sum', value: 'sum' },
  { label: 'Quiz', value: 'quiz' },
];

const GROUP_OPTIONS: SegmentedOption<'1' | '2'>[] = [
  { label: '1', value: '1' },
  { label: '2', value: '2' },
];

interface ItemRow {
  /**
   * Stable client-side identity, independent of array position. Uploads are
   * async, so a row must be addressable even if another row is added or
   * removed while it is in flight — array index is not safe for that.
   */
  key: string;
  /** Present for rows that already exist on the server. */
  id?: string;
  glyph: string;
  imageUrl: string;
  imagePublicId: string | null;
  /**
   * The item's picture as loaded from the server (`null` if it had none).
   * Image fields are only sent on save when `imageUrl` differs from this, so
   * an untouched picture is preserved rather than clobbered with `null`.
   */
  initialImageUrl: string | null;
  labelEn: string;
  labelMr: string;
  groupIndex: 1 | 2;
  isCorrect: boolean;
  uploading?: boolean;
}

/**
 * One interactive lesson step of a topic: intro / tap / sum / quiz. A parent
 * form plus a repeating item list, saved by diffing against the server —
 * the same shape as `edit-question.tsx`. There is no single-step read, so
 * the step is found inside its topic's `steps`, exactly as `edit-question.tsx`
 * finds its question inside the test.
 */
export default function EditLessonStepScreen() {
  const { topicId, id } = useLocalSearchParams<{ topicId: string; id?: string }>();
  const editing = !!id;

  const muted = useThemeColor({}, 'muted');
  const tint = useThemeColor({}, 'tint');
  const iconColor = useThemeColor({}, 'icon');
  const danger = useThemeColor({}, 'danger');
  const surface = useThemeColor({}, 'surface');

  const topicFetcher = useCallback(
    (signal: AbortSignal) => api.getAdminTopicDetail(topicId, { signal }),
    [topicId],
  );
  const { data: topic, loading, error, refetch } = useApi<TopicDetail>(topicFetcher, { enabled: !!topicId });

  const [kind, setKind] = useState<LessonStepKind>('intro');
  const [promptEn, setPromptEn] = useState('');
  const [promptMr, setPromptMr] = useState('');
  const [hintEn, setHintEn] = useState('');
  const [hintMr, setHintMr] = useState('');
  const [answerEn, setAnswerEn] = useState('');
  const [answerMr, setAnswerMr] = useState('');
  const [glyph, setGlyph] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePublicId, setImagePublicId] = useState<string | null>(null);
  /** The step's picture as loaded from the server — image fields are only sent when this changes. */
  const [initialImageUrl, setInitialImageUrl] = useState('');
  const [imageUploading, setImageUploading] = useState(false);
  const [items, setItems] = useState<ItemRow[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | null>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  /** A kind change while items exist must be confirmed before they are dropped. */
  const [pendingKind, setPendingKind] = useState<LessonStepKind | null>(null);

  const itemKeySeq = useRef(0);
  function nextItemKey(): string {
    itemKeySeq.current += 1;
    return `item-${itemKeySeq.current}`;
  }

  // There is no single-step read, so the step is found within its topic.
  useEffect(() => {
    if (!topic || !id) return;
    const found = topic.steps.find((step) => step.id === id);
    if (!found) return;
    setKind(found.kind);
    setPromptEn(found.promptEn);
    setPromptMr(found.promptMr ?? '');
    setHintEn(found.hintEn ?? '');
    setHintMr(found.hintMr ?? '');
    setAnswerEn(found.answerEn ?? '');
    setAnswerMr(found.answerMr ?? '');
    setGlyph(found.glyph ?? '');
    setImageUrl(found.imageUrl ?? '');
    setInitialImageUrl(found.imageUrl ?? '');
    setItems(
      found.items.map((item) => ({
        key: nextItemKey(),
        id: item.id,
        glyph: item.glyph ?? '',
        imageUrl: item.imageUrl ?? '',
        imagePublicId: null,
        initialImageUrl: item.imageUrl,
        labelEn: item.labelEn,
        labelMr: item.labelMr ?? '',
        groupIndex: item.groupIndex === 2 ? 2 : 1,
        isCorrect: item.isCorrect,
      })),
    );
  }, [topic, id]);

  function applyKindChange(next: LessonStepKind) {
    setKind(next);
    setItems([]);
  }

  function requestKindChange(next: LessonStepKind) {
    if (next === kind) return;
    if (items.length > 0) setPendingKind(next);
    else applyKindChange(next);
  }

  function updateItem(key: string, patch: Partial<ItemRow>) {
    setItems((rows) => rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  function addItem() {
    setItems((rows) => [
      ...rows,
      {
        key: nextItemKey(),
        glyph: '',
        imageUrl: '',
        imagePublicId: null,
        initialImageUrl: null,
        labelEn: '',
        labelMr: '',
        groupIndex: 1,
        isCorrect: kind === 'quiz' && rows.length === 0,
      },
    ]);
  }

  function removeItem(key: string) {
    setItems((rows) => {
      const target = rows.find((row) => row.key === key);
      const next = rows.filter((row) => row.key !== key);
      // Deleting the correct item leaves none marked — move the mark to the
      // first item so the "exactly one correct" invariant holds for a quiz.
      if (kind === 'quiz' && target?.isCorrect && next.length > 0 && !next.some((row) => row.isCorrect)) {
        next[0] = { ...next[0], isCorrect: true };
      }
      return next;
    });
  }

  async function pickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9 });
    if (result.canceled) return;
    setFormError(null);
    const asset = result.assets[0];
    const file: PickedFile = { uri: asset.uri, name: asset.fileName, mimeType: asset.mimeType, size: asset.fileSize };

    setImageUploading(true);
    try {
      const stored = await api.uploadMedia(file);
      setImageUrl(stored.url);
      setImagePublicId(stored.publicId);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Image upload failed.');
    } finally {
      setImageUploading(false);
    }
  }

  /** Same flow as `pickImage`, scoped to one item row (matched by `key`, not index, so an in-flight upload survives other rows being added or removed). */
  async function pickItemImage(key: string) {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9 });
    if (result.canceled) return;
    setFormError(null);
    const asset = result.assets[0];
    const file: PickedFile = { uri: asset.uri, name: asset.fileName, mimeType: asset.mimeType, size: asset.fileSize };

    updateItem(key, { uploading: true });
    try {
      const stored = await api.uploadMedia(file);
      updateItem(key, { imageUrl: stored.url, imagePublicId: stored.publicId, uploading: false });
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Image upload failed.');
      updateItem(key, { uploading: false });
    }
  }

  function validate(): boolean {
    const errors: Record<string, string | null> = {};
    if (!promptEn.trim()) errors.promptEn = 'Enter the English prompt.';

    if (kind === 'quiz') {
      if (items.length < 2) errors.items = 'Add at least two choices.';
      else if (items.filter((row) => row.isCorrect).length !== 1) errors.items = 'Mark exactly one choice as correct.';
    } else if (kind === 'tap') {
      if (items.length < 1) errors.items = 'Add at least one thing to tap.';
    } else if (kind === 'sum') {
      const hasGroup1 = items.some((row) => row.groupIndex === 1);
      const hasGroup2 = items.some((row) => row.groupIndex === 2);
      if (!hasGroup1 || !hasGroup2) errors.items = 'A sum needs an item in group 1 and in group 2.';
    }

    if (!errors.items && kind !== 'intro') {
      const missingGlyph = items.some((row) => !row.glyph.trim() && !row.imageUrl.trim());
      if (missingGlyph) errors.items = 'Every item needs a glyph or an image.';
    }

    // The server requires a non-empty `labelEn` on every item. Caught here
    // because the step is created before its items are: without this, a
    // blank label commits the step and then 400s the item POST, leaving an
    // orphan step behind and an unexplained error on screen.
    if (!errors.items && kind !== 'intro' && items.some((row) => !row.labelEn.trim())) {
      errors.items = 'Every item needs an English label.';
    }

    setFieldErrors(errors);
    return Object.values(errors).every((value) => !value);
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    setFormError(null);
    try {
      const trimmedImageUrl = imageUrl.trim() || null;
      const nextImagePublicId = trimmedImageUrl ? imagePublicId : null;

      let stepId = id as string;
      if (editing) {
        const payload: Partial<Parameters<typeof api.updateLessonStep>[1]> = {
          kind,
          promptEn: promptEn.trim(),
          promptMr: promptMr.trim() || null,
          hintEn: hintEn.trim() || null,
          hintMr: hintMr.trim() || null,
          answerEn: kind === 'intro' ? null : answerEn.trim() || null,
          answerMr: kind === 'intro' ? null : answerMr.trim() || null,
          glyph: glyph.trim() || null,
        };
        // Only send the image fields when they changed — the server has no
        // `imagePublicId` to compare against on the client.
        if (trimmedImageUrl !== initialImageUrl) {
          payload.imageUrl = trimmedImageUrl;
          payload.imagePublicId = nextImagePublicId;
        }
        await api.updateLessonStep(stepId, payload);
      } else {
        const created = await api.createLessonStep({
          topicId,
          kind,
          promptEn: promptEn.trim(),
          promptMr: promptMr.trim() || null,
          hintEn: hintEn.trim() || null,
          hintMr: hintMr.trim() || null,
          answerEn: kind === 'intro' ? null : answerEn.trim() || null,
          answerMr: kind === 'intro' ? null : answerMr.trim() || null,
          glyph: glyph.trim() || null,
          imageUrl: trimmedImageUrl,
          imagePublicId: nextImagePublicId,
          // One past the highest live order, not the live count: deleting a
          // middle step leaves a gap, so count + 1 would land on an order a
          // later step still holds and the unique index would reject it.
          order: (topic?.steps ?? []).reduce((max, step) => Math.max(max, step.order), 0) + 1,
        });
        stepId = created.id;
      }

      // Diff items against the server rows, exactly as edit-question.tsx
      // diffs its options — order is taken from array position.
      const serverItems = topic?.steps.find((step) => step.id === id)?.items ?? [];
      const keptIds = new Set(items.filter((row) => row.id).map((row) => row.id as string));
      for (const server of serverItems) {
        if (!keptIds.has(server.id)) await api.deleteLessonStepItem(server.id);
      }
      let itemOrder = 1;
      for (const row of items) {
        const trimmedItemImageUrl = row.imageUrl.trim() || null;
        // Only send the image fields when they changed, so an untouched
        // picture (including one this form never uploaded, e.g. seeded data)
        // is preserved instead of being overwritten with null.
        const itemImageChanged = trimmedItemImageUrl !== row.initialImageUrl;

        const payload: {
          glyph: string | null;
          labelEn: string;
          labelMr: string | null;
          groupIndex: number;
          isCorrect: boolean;
          order: number;
          imageUrl?: string | null;
          imagePublicId?: string | null;
        } = {
          glyph: row.glyph.trim() || null,
          labelEn: row.labelEn.trim(),
          labelMr: row.labelMr.trim() || null,
          groupIndex: row.groupIndex,
          isCorrect: row.isCorrect,
          order: itemOrder,
        };
        if (itemImageChanged) {
          payload.imageUrl = trimmedItemImageUrl;
          payload.imagePublicId = trimmedItemImageUrl ? row.imagePublicId : null;
        }

        if (row.id) {
          const server = serverItems.find((serverRow) => serverRow.id === row.id);
          const changed =
            !server ||
            server.glyph !== payload.glyph ||
            server.labelEn !== payload.labelEn ||
            server.labelMr !== payload.labelMr ||
            server.groupIndex !== payload.groupIndex ||
            server.isCorrect !== payload.isCorrect ||
            server.order !== itemOrder ||
            itemImageChanged;
          if (changed) await api.updateLessonStepItem(row.id, payload);
        } else {
          await api.createLessonStepItem({ stepId, ...payload });
        }
        itemOrder += 1;
      }

      router.back();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Could not save the step.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading label="Loading step…" />;
  if (error) {
    return <ErrorView message={error} onRetry={() => refetch()} />;
  }

  return (
    <>
      <Screen>
        <ScreenHeader
          title={editing ? 'Edit step' : 'Add step'}
          onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/content'))}
        />

        <View style={styles.body}>
          <Panel title="Step">
            <Segmented label="Type" options={KIND_OPTIONS} value={kind} onChange={requestKindChange} />
            <Input
              label="Prompt (English)"
              value={promptEn}
              onChangeText={setPromptEn}
              error={fieldErrors.promptEn}
              multiline
              placeholder="e.g. Let's count together!"
              autoCapitalize="sentences"
              style={[styles.multilineInput, styles.fieldGap]}
            />
            <Input
              label="Prompt (Marathi)"
              value={promptMr}
              onChangeText={setPromptMr}
              multiline
              placeholder="Optional"
              style={[styles.multilineInput, styles.fieldGap]}
            />
            <Input
              label="Hint (English)"
              value={hintEn}
              onChangeText={setHintEn}
              placeholder="e.g. Tap on the apples."
              autoCapitalize="sentences"
              style={styles.fieldGap}
            />
            <Input
              label="Hint (Marathi)"
              value={hintMr}
              onChangeText={setHintMr}
              placeholder="Optional"
              style={styles.fieldGap}
            />
            {kind !== 'intro' ? (
              <>
                <Input
                  label="Answer line (English)"
                  value={answerEn}
                  onChangeText={setAnswerEn}
                  placeholder="Said when the step resolves. Optional."
                  autoCapitalize="sentences"
                  style={styles.fieldGap}
                />
                <Input
                  label="Answer line (Marathi)"
                  value={answerMr}
                  onChangeText={setAnswerMr}
                  placeholder="Optional"
                  style={styles.fieldGap}
                />
              </>
            ) : null}
          </Panel>

          <Panel title="Picture">
            <Input
              label="Glyph"
              value={glyph}
              onChangeText={setGlyph}
              placeholder="e.g. 🍎 or 1"
              autoCapitalize="none"
            />
            <View style={[styles.imageRow, styles.fieldGap]}>
              {imageUrl ? (
                <ExpoImage
                  source={{ uri: imageUrl }}
                  style={[styles.imageThumb, { backgroundColor: surface }]}
                  contentFit="cover"
                  transition={150}
                />
              ) : null}
              <View style={styles.imageActions}>
                {imageUploading ? (
                  <ActivityIndicator color={tint} />
                ) : (
                  <>
                    <Button
                      title={imageUrl ? 'Replace image' : 'Add image'}
                      icon="upload"
                      variant="secondary"
                      size="sm"
                      onPress={pickImage}
                    />
                    {imageUrl ? (
                      <Button
                        title="Remove"
                        icon="trash"
                        variant="ghost"
                        size="sm"
                        onPress={() => { setImageUrl(''); setImagePublicId(null); }}
                      />
                    ) : null}
                  </>
                )}
              </View>
            </View>
          </Panel>

          {kind !== 'intro' ? (
            <Panel
              title="Items"
              subtitle={
                kind === 'quiz'
                  ? 'Tap the circle to mark the correct choice'
                  : kind === 'sum'
                    ? 'Assign each item to group 1 or 2'
                    : 'What the student taps'
              }>
              {fieldErrors.items ? (
                <Text style={[styles.itemsError, { color: danger }]}>{fieldErrors.items}</Text>
              ) : null}
              <View style={styles.itemList}>
                {items.map((row, index) => (
                  <View key={row.key} style={[styles.itemCard, { borderColor: surface }]}>
                    <View style={styles.itemHeader}>
                      {kind === 'quiz' ? (
                        <Pressable
                          onPress={() => setItems((rows) => rows.map((r) => ({ ...r, isCorrect: r.key === row.key })))}
                          hitSlop={8}
                          accessibilityRole="radio"
                          accessibilityLabel={`Item ${index + 1}${row.isCorrect ? ', correct answer' : ''}`}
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
                      ) : null}
                      <Input
                        value={row.glyph}
                        onChangeText={(value) => updateItem(row.key, { glyph: value })}
                        placeholder="e.g. 🍎"
                        autoCapitalize="none"
                        style={styles.itemGlyphInput}
                      />
                      {row.uploading ? (
                        <View style={styles.itemImageSpinner}>
                          <ActivityIndicator color={tint} size="small" />
                        </View>
                      ) : row.imageUrl ? (
                        <View style={styles.itemImageWithRemove}>
                          <ExpoImage
                            source={{ uri: row.imageUrl }}
                            style={[styles.itemImageThumb, { backgroundColor: surface }]}
                            contentFit="cover"
                            transition={150}
                          />
                          <Pressable
                            onPress={() => updateItem(row.key, { imageUrl: '', imagePublicId: null })}
                            hitSlop={8}
                            accessibilityRole="button"
                            accessibilityLabel="Remove item image"
                            style={[styles.itemImageRemove, { backgroundColor: danger }]}>
                            {/* Fixed white, not themed: same reasoning as Button's `danger`
                                variant — the icon sits on a solid, non-themed danger fill. */}
                            <Icon name="x" size={12} color="#ffffff" strokeWidth={2.4} />
                          </Pressable>
                        </View>
                      ) : (
                        <Pressable
                          onPress={() => pickItemImage(row.key)}
                          hitSlop={8}
                          accessibilityRole="button"
                          accessibilityLabel="Add item image"
                          style={[styles.itemImageAdd, { borderColor: iconColor }]}>
                          <Icon name="upload" size={16} color={iconColor} strokeWidth={2} />
                        </Pressable>
                      )}
                      <Pressable
                        onPress={() => removeItem(row.key)}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel="Remove item"
                        style={styles.itemRemove}>
                        <Icon name="x" size={18} color={danger} strokeWidth={2.2} />
                      </Pressable>
                    </View>
                    <Input
                      label="Label (English)"
                      value={row.labelEn}
                      onChangeText={(value) => updateItem(row.key, { labelEn: value })}
                      autoCapitalize="sentences"
                      style={styles.fieldGapSm}
                    />
                    <Input
                      label="Label (Marathi)"
                      value={row.labelMr}
                      onChangeText={(value) => updateItem(row.key, { labelMr: value })}
                      placeholder="Optional"
                      style={styles.fieldGapSm}
                    />
                    {kind === 'sum' ? (
                      <Segmented
                        label="Group"
                        options={GROUP_OPTIONS}
                        value={String(row.groupIndex) as '1' | '2'}
                        onChange={(value) => updateItem(row.key, { groupIndex: Number(value) as 1 | 2 })}
                        style={styles.fieldGapSm}
                      />
                    ) : null}
                  </View>
                ))}
              </View>
              <Button title="Add item" icon="plus" variant="secondary" size="sm" onPress={addItem} style={styles.panelButton} />
            </Panel>
          ) : null}

          {formError ? <Text style={[styles.formError, { color: danger }]}>{formError}</Text> : null}

          <Button
            title={editing ? 'Save changes' : 'Create step'}
            icon="check"
            loading={saving}
            onPress={handleSave}
            fullWidth
          />
          <Text style={[styles.hint, { color: muted }]}>
            {editing ? '' : 'The step is added to the topic; set its items above before saving.'}
          </Text>
        </View>
      </Screen>

      <ConfirmSheet
        open={!!pendingKind}
        title="Change step type?"
        message="This step's items will be removed. Add new ones for the new type."
        confirmLabel="Change type"
        onConfirm={() => {
          if (pendingKind) applyKindChange(pendingKind);
          setPendingKind(null);
        }}
        onClose={() => setPendingKind(null)}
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
  multilineInput: {
    height: 80,
    textAlignVertical: 'top',
    paddingTop: Spacing.md,
  },
  fieldGap: {
    marginTop: Spacing.lg,
  },
  fieldGapSm: {
    marginTop: Spacing.md,
  },
  imageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  imageThumb: {
    width: 56,
    height: 56,
    borderRadius: Radius.md,
    overflow: 'hidden',
  },
  imageActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  itemsError: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
    marginBottom: Spacing.md,
  },
  itemList: {
    gap: Spacing.md,
  },
  itemCard: {
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  itemHeader: {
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
  itemGlyphInput: {
    flex: 1,
  },
  itemImageSpinner: {
    width: 32,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemImageWithRemove: {
    position: 'relative',
    width: 32,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemImageThumb: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    overflow: 'hidden',
  },
  itemImageRemove: {
    position: 'absolute',
    top: -2,
    right: -6,
    width: 18,
    height: 18,
    borderRadius: 9,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemImageAdd: {
    width: 32,
    height: MIN_TOUCH_TARGET,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderStyle: 'dashed',
    // Android does not clip on borderRadius alone.
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemRemove: {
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
