import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Appear } from '@/components/ui/appear';
import { ConfirmSheet, FormSheet } from '@/components/ui/form-sheet';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorView } from '@/components/ui/error-view';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Loading } from '@/components/ui/loading';
import { Panel } from '@/components/ui/panel';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Button } from '@/components/ui/button';
import { UnitCard } from '@/components/ui/unit-card';
import { Fonts, FontSizes, MIN_TOUCH_TARGET, Radius, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api, ApiError } from '@/lib/api';
import { subjectVisual } from '@/lib/subject-visuals';
import type { ChapterSummary, Subject } from '@/lib/types';

interface SubjectData {
  subject: Subject;
  chapters: ChapterSummary[];
}

/**
 * A subject's units — the student app's view with management layered on: edit
 * or delete the subject from the header, add a unit below. Each unit's own
 * edit/delete lives on the unit screen, keeping these cards identical to the
 * student design.
 */
export default function SubjectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const tint = useThemeColor({}, 'tint');
  const iconColor = useThemeColor({}, 'icon');
  const danger = useThemeColor({}, 'danger');
  const searchField = useThemeColor({}, 'searchField');
  const { width: windowWidth } = useWindowDimensions();

  const fetcher = useCallback(
    async (signal: AbortSignal): Promise<SubjectData> => {
      const [subject, chapters] = await Promise.all([
        api.getAdminSubject(id, { signal }),
        api.listAdminChapters(id, { signal }),
      ]);
      return { subject, chapters: chapters.items };
    },
    [id],
  );

  const { data, loading, error, refreshing, refetch } = useApi<SubjectData>(fetcher, { enabled: !!id });

  const [unitSheet, setUnitSheet] = useState<'closed' | 'create'>('closed');
  const [unitTitle, setUnitTitle] = useState('');
  const [unitDescription, setUnitDescription] = useState('');
  const [unitOrder, setUnitOrder] = useState('');
  const [unitError, setUnitError] = useState<string | null>(null);
  const [unitFormError, setUnitFormError] = useState<string | null>(null);
  const [savingUnit, setSavingUnit] = useState(false);

  const [subjectSheetOpen, setSubjectSheetOpen] = useState(false);
  const [subjectName, setSubjectName] = useState('');
  const [subjectOrder, setSubjectOrder] = useState('');
  const [subjectFieldError, setSubjectFieldError] = useState<string | null>(null);
  const [subjectFormError, setSubjectFormError] = useState<string | null>(null);
  const [savingSubject, setSavingSubject] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (loading) return <Loading label="Loading units…" />;
  if (error || !data) {
    return <ErrorView message={error ?? 'Subject unavailable.'} onRetry={() => refetch()} />;
  }

  const { subject, chapters } = data;
  const hero = subjectVisual(subject).hero;

  // Sized from the window rather than `width: '100%'` + `aspectRatio` — see the
  // comment in the student app's equivalent screen.
  const resolvedHero = hero ? Image.resolveAssetSource(hero) : null;
  const heroRatio = resolvedHero?.height ? resolvedHero.width / resolvedHero.height : 16 / 9;
  const heroWidth = Math.max(0, windowWidth - Spacing.lg * 2);
  const heroHeight = Math.round(heroWidth / heroRatio);

  function openCreateUnit() {
    setUnitTitle('');
    setUnitDescription('');
    setUnitOrder(String(chapters.reduce((max, chapter) => Math.max(max, chapter.order), 0) + 1));
    setUnitError(null);
    setUnitFormError(null);
    setUnitSheet('create');
  }

  async function handleCreateUnit() {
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
      await api.createChapter({
        subjectId: subject.id,
        title: trimmed,
        description: unitDescription.trim() || null,
        order: parsedOrder,
      });
      setUnitSheet('closed');
      refetch();
    } catch (err) {
      setUnitFormError(err instanceof ApiError ? err.message : 'Could not create the unit.');
    } finally {
      setSavingUnit(false);
    }
  }

  function openEditSubject() {
    setSubjectName(subject.name);
    setSubjectOrder(String(subject.order));
    setSubjectFieldError(null);
    setSubjectFormError(null);
    setSubjectSheetOpen(true);
  }

  async function handleUpdateSubject() {
    const trimmed = subjectName.trim();
    if (!trimmed) {
      setSubjectFieldError('Enter a subject name.');
      return;
    }
    const parsedOrder = Number(subjectOrder);
    if (!Number.isInteger(parsedOrder) || parsedOrder < 1) {
      setSubjectFieldError('Order must be a positive whole number.');
      return;
    }
    setSavingSubject(true);
    setSubjectFormError(null);
    try {
      await api.updateSubject(subject.id, { name: trimmed, order: parsedOrder });
      setSubjectSheetOpen(false);
      refetch();
    } catch (err) {
      setSubjectFormError(err instanceof ApiError ? err.message : 'Could not save the subject.');
    } finally {
      setSavingSubject(false);
    }
  }

  async function handleDeleteSubject() {
    setDeleteError(null);
    try {
      await api.deleteSubject(subject.id);
      router.back();
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.message : 'Could not delete the subject.');
    }
  }

  return (
    <>
      <Screen bleed refreshing={refreshing} onRefresh={() => refetch(true)}>
        <ScreenHeader
          title={subject.name}
          titleColor={text}
          onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/content'))}
          trailing={
            <View style={styles.headerActions}>
              <PressableScale
                onPress={openEditSubject}
                scaleTo={0.9}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel="Edit subject"
                style={styles.headerButton}>
                <Icon name="pencil" size={18} color={iconColor} strokeWidth={2} />
              </PressableScale>
              <PressableScale
                onPress={() => { setConfirmDelete(true); setDeleteError(null); }}
                scaleTo={0.9}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel="Delete subject"
                style={styles.headerButton}>
                <Icon name="trash" size={18} color={danger} strokeWidth={2} />
              </PressableScale>
            </View>
          }
        />

        <View style={styles.body}>
          {hero ? (
            <Image
              source={hero}
              style={[styles.hero, { width: heroWidth, height: heroHeight }]}
              resizeMode="cover"
              accessibilityIgnoresInvertColors
            />
          ) : null}

          <View style={styles.metaRow}>
            <View style={[styles.pill, { backgroundColor: searchField }]}>
              <Icon name="book" size={16} color={tint} strokeWidth={2} />
              <Text style={[styles.pillLabel, { color: text }]}>
                {chapters.length} {chapters.length === 1 ? 'Unit' : 'Units'}
              </Text>
            </View>
          </View>

          <Text style={[styles.sectionTitle, { color: text }]}>Units</Text>

          {chapters.length === 0 ? (
            <EmptyState icon="book" title="No units yet" hint="Add the first unit to start adding topics." />
          ) : (
            <View style={styles.list}>
              {chapters.map((chapter, index) => (
                <Appear key={chapter.id} delay={Math.min(index, 8) * 50}>
                  <UnitCard
                    number={index + 1}
                    title={chapter.title}
                    meta={chapter.description ?? 'Tap to see topics'}
                    onPress={() => router.push(`/chapter/${chapter.id}`)}
                  />
                </Appear>
              ))}
            </View>
          )}

          <Button title="Add unit" icon="plus" onPress={openCreateUnit} />
        </View>
      </Screen>

      <FormSheet
        open={unitSheet === 'create'}
        title="Add unit"
        submitLabel="Create"
        submitting={savingUnit}
        error={unitFormError}
        onSubmit={handleCreateUnit}
        onClose={() => setUnitSheet('closed')}>
        <Input
          label="Unit title"
          value={unitTitle}
          onChangeText={(value) => { setUnitTitle(value); setUnitError(null); }}
          placeholder="e.g. Unit 1 — Beginning with Phonics"
          error={unitError}
          autoCapitalize="sentences"
        />
        <Input
          label="Description (optional)"
          value={unitDescription}
          onChangeText={setUnitDescription}
          placeholder="Shown under the unit title"
          multiline
          style={styles.fieldGap}
        />
        <Input
          label="Order"
          value={unitOrder}
          onChangeText={setUnitOrder}
          keyboardType="number-pad"
          placeholder="Position among units"
          style={styles.fieldGap}
        />
      </FormSheet>

      <FormSheet
        open={subjectSheetOpen}
        title="Edit subject"
        submitting={savingSubject}
        error={subjectFormError}
        onSubmit={handleUpdateSubject}
        onClose={() => setSubjectSheetOpen(false)}>
        <Input
          label="Subject name"
          value={subjectName}
          onChangeText={(value) => { setSubjectName(value); setSubjectFieldError(null); }}
          error={subjectFieldError}
          autoCapitalize="words"
        />
        <Input
          label="Order"
          value={subjectOrder}
          onChangeText={setSubjectOrder}
          keyboardType="number-pad"
          style={styles.fieldGap}
        />
      </FormSheet>

      <ConfirmSheet
        open={confirmDelete}
        title={`Delete ${subject.name}?`}
        message={deleteError ?? 'This deletes the subject and every unit, topic, image, video, test and practice inside it.'}
        onConfirm={handleDeleteSubject}
        onClose={() => setConfirmDelete(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    gap: Spacing.xl,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  headerButton: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  hero: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    height: 40,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.sm,
    overflow: 'hidden',
  },
  pillLabel: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.semibold,
  },
  sectionTitle: {
    fontSize: FontSizes.subtitle,
    fontFamily: Fonts.bold,
  },
  list: {
    gap: Spacing.lg,
    marginTop: -Spacing.sm,
  },
  fieldGap: {
    marginTop: Spacing.lg,
  },
});
