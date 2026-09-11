import { Image as ExpoImage } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RichContent } from '@/components/rich-content';
import { Appear } from '@/components/ui/appear';
import { Button } from '@/components/ui/button';
import { ConfirmSheet } from '@/components/ui/form-sheet';
import { ErrorView } from '@/components/ui/error-view';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Loading } from '@/components/ui/loading';
import { Panel } from '@/components/ui/panel';
import { PressableScale } from '@/components/ui/pressable-scale';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Segmented } from '@/components/ui/segmented';
import { Fonts, FontSizes, MIN_TOUCH_TARGET, Radius, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api, ApiError, uploadDirectToCloudinary } from '@/lib/api';
import type { LessonStep, PickedFile, TopicDetail } from '@/lib/types';

/** Short label for a step's `kind`, shown in the steps list. */
const KIND_LABELS: Record<LessonStep['kind'], string> = {
  intro: 'Intro',
  tap: 'Tap',
  sum: 'Sum',
  quiz: 'Quiz',
};

interface ImageRow {
  /** Present for rows that already exist on the server. */
  id?: string;
  url: string;
  publicId: string | null;
  caption: string;
  /** Upload progress for freshly picked images. */
  uploading?: boolean;
  progress?: number;
}

interface ActivityRow {
  id?: string;
  text: string;
}

/**
 * The topic editor: basics, the Markdown+LaTeX explanation (with a live
 * preview), the video (direct-to-Cloudinary upload with progress, or a URL),
 * images and the activity checklist. Create mode takes `?chapterId=`; edit
 * mode takes `?id=`.
 */
export default function EditTopicScreen() {
  const { id, chapterId } = useLocalSearchParams<{ id?: string; chapterId?: string }>();
  const insets = useSafeAreaInsets();
  const editing = !!id;

  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const tint = useThemeColor({}, 'tint');
  const danger = useThemeColor({}, 'danger');
  const surface = useThemeColor({}, 'surface');

  const topicFetcher = useCallback(
    (signal: AbortSignal) => api.getAdminTopicDetail(id as string, { signal }),
    [id],
  );
  const { data: topic, loading, error, refetch } = useApi<TopicDetail>(topicFetcher, { enabled: editing });

  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('');
  const [explanation, setExplanation] = useState('');
  const [explainMode, setExplainMode] = useState<'edit' | 'preview'>('edit');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoPublicId, setVideoPublicId] = useState<string | null>(null);
  /** The video URL as loaded from the server — video fields are only sent when this changes. */
  const [initialVideoUrl, setInitialVideoUrl] = useState('');
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [images, setImages] = useState<ImageRow[]>([]);
  const [activities, setActivities] = useState<ActivityRow[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | null>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingImage, setDeletingImage] = useState<ImageRow | null>(null);
  const [deletingStep, setDeletingStep] = useState<LessonStep | null>(null);
  const [deleteStepError, setDeleteStepError] = useState<string | null>(null);

  // Hydrate the form once the topic loads.
  useEffect(() => {
    if (!topic) return;
    setTitle(topic.title);
    setDuration(String(topic.estimatedDuration));
    setExplanation(topic.explanation);
    setVideoUrl(topic.videoUrl ?? '');
    setVideoPublicId(topic.videoPublicId ?? null);
    setInitialVideoUrl(topic.videoUrl ?? '');
    setImages(topic.images.map((image) => ({ id: image.id, url: image.imageUrl, publicId: image.publicId, caption: image.caption ?? '' })));
    setActivities(topic.activities.map((activity) => ({ id: activity.id, text: activity.text })));
  }, [topic]);

  // The topic's position is server-managed: a new topic is appended after the
  // unit's existing ones, and the admin can never reshuffle them.

  async function pickVideo() {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['videos'] });
    if (result.canceled) return;
    const asset = result.assets[0];
    const file: PickedFile = { uri: asset.uri, name: asset.fileName, mimeType: asset.mimeType, size: asset.fileSize };

    setVideoUploading(true);
    setVideoProgress(0);
    setFormError(null);
    try {
      const ticket = await api.getUploadSignature('video');
      const uploaded = await uploadDirectToCloudinary(file, ticket, setVideoProgress);
      setVideoUrl(uploaded.url);
      setVideoPublicId(uploaded.publicId);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Video upload failed.');
    } finally {
      setVideoUploading(false);
    }
  }

  async function pickImages() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.9,
    });
    if (result.canceled) return;
    setFormError(null);

    // Upload sequentially: each row shows its own progress, and the backend's
    // rate limit is per-user per-window — a burst of parallel uploads can trip it.
    for (const asset of result.assets) {
      const file: PickedFile = { uri: asset.uri, name: asset.fileName, mimeType: asset.mimeType, size: asset.fileSize };
      setImages((rows) => [...rows, { url: asset.uri, publicId: null, caption: '', uploading: true, progress: 0 }]);

      try {
        const stored = await api.uploadMedia(file);
        setImages((rows) =>
          rows.map((row) =>
            row.uploading
              ? { url: stored.url, publicId: stored.publicId, caption: '', uploading: false, progress: 1 }
              : row,
          ),
        );
      } catch (err) {
        setImages((rows) => rows.filter((row) => !row.uploading));
        setFormError(err instanceof ApiError ? err.message : 'Image upload failed.');
      }
    }
  }

  async function deleteExistingImage() {
    if (!deletingImage?.id) return;
    try {
      await api.deleteTopicImage(deletingImage.id);
      setImages((rows) => rows.filter((row) => row.id !== deletingImage.id));
      setDeletingImage(null);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Could not delete the image.');
    }
  }

  async function deleteStep() {
    if (!deletingStep) return;
    setDeleteStepError(null);
    try {
      await api.deleteLessonStep(deletingStep.id);
      setDeletingStep(null);
      refetch();
    } catch (err) {
      setDeleteStepError(err instanceof ApiError ? err.message : 'Could not delete the step.');
    }
  }

  function validate(): boolean {
    const errors: Record<string, string | null> = {};
    if (!title.trim()) errors.title = 'Enter a topic title.';
    if (!explanation.trim()) errors.explanation = 'Enter an explanation (Markdown).';
    const parsedDuration = Number(duration);
    if (!Number.isInteger(parsedDuration) || parsedDuration < 1) errors.duration = 'Minutes must be a positive whole number.';
    if (videoUrl.trim() && !/^https?:\/\//.test(videoUrl.trim())) errors.videoUrl = 'Videos must be an uploaded file or an http(s) URL.';
    setFieldErrors(errors);
    return Object.values(errors).every((value) => !value);
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    setFormError(null);
    try {
      const parsedDuration = Number(duration);
      const nextVideoUrl = videoUrl.trim() || null;
      const nextVideoPublicId = nextVideoUrl ? videoPublicId : null;

      let topicId = id as string;
      if (editing) {
        const payload: Parameters<typeof api.updateTopic>[1] = {
          title: title.trim(),
          explanation,
          estimatedDuration: parsedDuration,
        };
        // Only send the video fields when they changed: a seeded `local:` URL is
        // not a valid http(s) URL and must not be re-validated on the server.
        if (nextVideoUrl !== initialVideoUrl) {
          payload.videoUrl = nextVideoUrl;
          payload.videoPublicId = nextVideoPublicId;
        }
        await api.updateTopic(id as string, payload);
      } else {
        const created = await api.createTopic({
          chapterId: chapterId as string,
          title: title.trim(),
          explanation,
          videoUrl: nextVideoUrl,
          videoPublicId: nextVideoPublicId,
          estimatedDuration: parsedDuration,
        });
        topicId = created.id;
      }

      // Create rows for freshly uploaded images (their assets are already in
      // Cloudinary; only the database rows were waiting for a topic id).
      const existingCount = images.filter((row) => row.id).length;
      let nextDisplayOrder = existingCount + 1;
      for (const row of images) {
        if (row.id || row.uploading) continue;
        await api.createTopicImage({
          topicId,
          imageUrl: row.url,
          publicId: row.publicId,
          caption: row.caption.trim() || null,
          displayOrder: nextDisplayOrder,
        });
        nextDisplayOrder += 1;
      }

      // Activities diff: create new steps, update changed ones, delete removed.
      const serverActivities = topic?.activities ?? [];
      const keptIds = new Set(activities.filter((row) => row.id).map((row) => row.id as string));
      for (const server of serverActivities) {
        if (!keptIds.has(server.id)) await api.deleteActivity(server.id);
      }
      let activityOrder = 1;
      for (const row of activities) {
        if (!row.text.trim()) {
          activityOrder += 1;
          continue;
        }
        if (row.id) {
          const server = serverActivities.find((serverRow) => serverRow.id === row.id);
          if (server?.text !== row.text || server.order !== activityOrder) {
            await api.updateActivity(row.id, { text: row.text.trim(), order: activityOrder });
          }
        } else {
          await api.createActivity({ topicId, text: row.text.trim(), order: activityOrder });
        }
        activityOrder += 1;
      }

      router.back();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Could not save the topic.');
    } finally {
      setSaving(false);
    }
  }

  if (editing && loading) return <Loading label="Loading topic…" />;
  if (editing && error) {
    return <ErrorView message={error} onRetry={() => refetch()} />;
  }

  return (
    <>
      <Screen>
        <ScreenHeader
          title={editing ? 'Edit topic' : 'Add topic'}
          subtitle={editing ? 'Changes appear in the student app immediately.' : undefined}
          onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/content'))}
        />

        <View style={[styles.body, { paddingBottom: insets.bottom + Spacing.xxl }]}>
          <Panel title="Basics">
            <Input
              label="Topic title"
              value={title}
              onChangeText={(value) => setTitle(value)}
              error={fieldErrors.title}
              autoCapitalize="sentences"
            />
            <Input
              label="Minutes"
              value={duration}
              onChangeText={setDuration}
              keyboardType="number-pad"
              error={fieldErrors.duration}
            />
          </Panel>

          <Panel title="Explanation">
            <Segmented
              label="Markdown + LaTeX"
              options={[
                { label: 'Write', value: 'edit' },
                { label: 'Preview', value: 'preview' },
              ]}
              value={explainMode}
              onChange={setExplainMode}
            />
            {explainMode === 'edit' ? (
              <Input
                value={explanation}
                onChangeText={setExplanation}
                multiline
                error={fieldErrors.explanation}
                placeholder="Write the lesson here. Markdown and $LaTeX$ are supported."
                style={styles.explanationInput}
              />
            ) : (
              <View style={styles.previewWrap}>
                {explanation.trim() ? (
                  <RichContent content={explanation} />
                ) : (
                  <Text style={[styles.previewEmpty, { color: muted }]}>Nothing to preview yet.</Text>
                )}
              </View>
            )}
          </Panel>

          <Panel title="Images" subtitle={`${images.length} ${images.length === 1 ? 'image' : 'images'}`}>
            {images.length === 0 ? (
              <Text style={[styles.panelEmpty, { color: muted }]}>No images on this topic yet.</Text>
            ) : (
              <View style={styles.imageList}>
                {images.map((row, index) => (
                  <View key={row.id ?? `row-${index}`} style={styles.imageRow}>
                    <ExpoImage
                      source={{ uri: row.url }}
                      style={[styles.imageThumb, { backgroundColor: surface }]}
                      contentFit="cover"
                      transition={150}
                    />
                    <View style={styles.imageFields}>
                      {row.uploading ? (
                        <>
                          <Text style={[styles.progressLabel, { color: text }]}>Uploading…</Text>
                          <ProgressBar progress={row.progress ?? 0} color={tint} height={6} />
                        </>
                      ) : (
                        <>
                          <Input
                            value={row.caption}
                            onChangeText={(value) =>
                              setImages((rows) => rows.map((r, i) => (i === index ? { ...r, caption: value } : r)))
                            }
                            onEndEditing={() => {
                              if (row.id) {
                                api.updateTopicImage(row.id, { caption: row.caption.trim() || null }).catch(() => {});
                              }
                            }}
                            placeholder="Caption (optional)"
                            autoCapitalize="sentences"
                          />
                          <PressableScale
                            onPress={() => (row.id ? setDeletingImage(row) : setImages((rows) => rows.filter((_, i) => i !== index)))}
                            scaleTo={0.9}
                            hitSlop={6}
                            accessibilityRole="button"
                            accessibilityLabel="Remove image"
                            style={styles.inlineDelete}>
                            <Icon name="trash" size={16} color={danger} strokeWidth={2} />
                            <Text style={[styles.inlineDeleteLabel, { color: danger }]}>
                              {row.id ? 'Delete' : 'Remove'}
                            </Text>
                          </PressableScale>
                        </>
                      )}
                    </View>
                  </View>
                ))}
              </View>
            )}
            <Button title="Add images" icon="plus" variant="secondary" size="sm" onPress={pickImages} style={styles.panelButton} />
          </Panel>

          <Panel title="Video">
            {videoUploading ? (
              <View style={styles.progressWrap}>
                <Text style={[styles.progressLabel, { color: text }]}>Uploading video…</Text>
                <ProgressBar progress={videoProgress} color={tint} height={8} />
              </View>
            ) : (
              <>
                <Input
                  label="Video URL (or upload below)"
                  value={videoUrl}
                  onChangeText={(value) => setVideoUrl(value)}
                  error={fieldErrors.videoUrl}
                  placeholder="https://…"
                />
                <View style={styles.videoActions}>
                  <Button title="Upload video" icon="upload" variant="secondary" onPress={pickVideo} size="sm" />
                  {videoUrl ? (
                    <Button
                      title="Remove"
                      icon="trash"
                      variant="ghost"
                      onPress={() => { setVideoUrl(''); setVideoPublicId(null); }}
                      size="sm"
                    />
                  ) : null}
                </View>
                {videoUrl && /^https?:\/\//.test(videoUrl) ? (
                  <Text style={[styles.videoHint, { color: muted }]} numberOfLines={1}>
                    {videoUrl}
                  </Text>
                ) : null}
              </>
            )}
          </Panel>

          <Panel title="Activities" subtitle="The “What We Will Learn?” checklist">
            {activities.length === 0 ? (
              <Text style={[styles.panelEmpty, { color: muted }]}>No activity steps yet.</Text>
            ) : (
              <View style={styles.activityList}>
                {activities.map((row, index) => (
                  <View key={row.id ?? `activity-${index}`} style={styles.activityRow}>
                    <Text style={[styles.activityIndex, { color: muted }]}>{index + 1}.</Text>
                    <Input
                      value={row.text}
                      onChangeText={(value) =>
                        setActivities((rows) => rows.map((r, i) => (i === index ? { ...r, text: value } : r)))
                      }
                      placeholder="e.g. Listen and sing along."
                      autoCapitalize="sentences"
                      style={styles.activityInput}
                    />
                    <PressableScale
                      onPress={() => setActivities((rows) => rows.filter((_, i) => i !== index))}
                      scaleTo={0.9}
                      hitSlop={6}
                      accessibilityRole="button"
                      accessibilityLabel="Remove step"
                      style={styles.stepDelete}>
                      <Icon name="x" size={18} color={danger} strokeWidth={2.2} />
                    </PressableScale>
                  </View>
                ))}
              </View>
            )}
            <Button
              title="Add step"
              icon="plus"
              variant="secondary"
              size="sm"
              onPress={() => setActivities((rows) => [...rows, { text: '' }])}
              style={styles.panelButton}
            />
          </Panel>

          <Panel
            title="Steps"
            subtitle="When a topic has interactive steps, the app plays the steps instead of the explanation pages.">
            {!editing ? (
              <Text style={[styles.panelEmpty, { color: muted }]}>Save the topic first, then add steps.</Text>
            ) : (
              <>
                {(topic?.steps.length ?? 0) === 0 ? (
                  <Text style={[styles.panelEmpty, { color: muted }]}>No interactive steps yet.</Text>
                ) : (
                  <View style={styles.stepList}>
                    {(topic?.steps ?? []).map((step) => (
                      <View key={step.id} style={styles.stepRow}>
                        <PressableScale
                          onPress={() => router.push(`/edit-lesson-step?topicId=${id}&id=${step.id}`)}
                          scaleTo={0.98}
                          accessibilityRole="button"
                          accessibilityLabel={`Edit step: ${step.promptEn}`}
                          style={styles.stepRowMain}>
                          <Text style={[styles.stepKind, { color: tint }]}>{KIND_LABELS[step.kind]}</Text>
                          <Text style={[styles.stepPrompt, { color: text }]} numberOfLines={2}>
                            {step.promptEn}
                          </Text>
                          <Text style={[styles.stepMeta, { color: muted }]}>
                            {step.items.length} {step.items.length === 1 ? 'item' : 'items'}
                          </Text>
                        </PressableScale>
                        <PressableScale
                          onPress={() => { setDeletingStep(step); setDeleteStepError(null); }}
                          scaleTo={0.9}
                          hitSlop={6}
                          accessibilityRole="button"
                          accessibilityLabel="Delete step"
                          style={styles.stepDelete}>
                          <Icon name="trash" size={18} color={danger} strokeWidth={2.2} />
                        </PressableScale>
                      </View>
                    ))}
                  </View>
                )}
                <Button
                  title="Add step"
                  icon="plus"
                  variant="secondary"
                  size="sm"
                  onPress={() => router.push(`/edit-lesson-step?topicId=${id}`)}
                  style={styles.panelButton}
                />
              </>
            )}
          </Panel>

          {formError ? <Text style={[styles.formError, { color: danger }]}>{formError}</Text> : null}

          <Button title={saving ? 'Saving…' : editing ? 'Save changes' : 'Create topic'} icon="check" loading={saving} onPress={handleSave} fullWidth />
          <Appear>
            <Text style={[styles.previewHint, { color: muted }]}>
              After saving, open the topic from its unit to preview it exactly as students will see it.
            </Text>
          </Appear>
        </View>
      </Screen>

      <ConfirmSheet
        open={!!deletingImage}
        title="Delete image?"
        message="The image is removed from this topic and deleted from storage."
        onConfirm={deleteExistingImage}
        onClose={() => setDeletingImage(null)}
      />

      <ConfirmSheet
        open={!!deletingStep}
        title="Delete step?"
        message={deleteStepError ?? 'This removes the step from the topic.'}
        onConfirm={deleteStep}
        onClose={() => setDeletingStep(null)}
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
  fieldRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  fieldRowItem: {
    flex: 1,
  },
  explanationInput: {
    height: 180,
    textAlignVertical: 'top',
    paddingTop: Spacing.md,
    marginTop: Spacing.sm,
  },
  previewWrap: {
    minHeight: 120,
    marginTop: Spacing.md,
  },
  previewEmpty: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
  },
  videoActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  videoHint: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.regular,
    marginTop: Spacing.sm,
  },
  progressWrap: {
    gap: Spacing.sm,
  },
  progressLabel: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.semibold,
  },
  panelEmpty: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
  },
  panelButton: {
    alignSelf: 'flex-start',
    marginTop: Spacing.md,
  },
  imageList: {
    gap: Spacing.lg,
  },
  imageRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'flex-start',
  },
  imageThumb: {
    width: 72,
    height: 72,
    borderRadius: Radius.md,
    overflow: 'hidden',
  },
  imageFields: {
    flex: 1,
    gap: Spacing.sm,
  },
  inlineDelete: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    minHeight: 32,
  },
  inlineDeleteLabel: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.semibold,
  },
  activityList: {
    gap: Spacing.md,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  activityIndex: {
    width: 20,
    fontSize: FontSizes.small,
    fontFamily: Fonts.semibold,
    textAlign: 'right',
  },
  activityInput: {
    flex: 1,
  },
  stepDelete: {
    width: 40,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepList: {
    gap: Spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  stepRowMain: {
    flex: 1,
    gap: 2,
  },
  stepKind: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.semibold,
    textTransform: 'uppercase',
  },
  stepPrompt: {
    fontSize: FontSizes.small,
    lineHeight: 20,
    fontFamily: Fonts.semibold,
  },
  stepMeta: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.regular,
  },
  formError: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
    textAlign: 'center',
  },
  previewHint: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.regular,
    textAlign: 'center',
    lineHeight: 18,
  },
});
