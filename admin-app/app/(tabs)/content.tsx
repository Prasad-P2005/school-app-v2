import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Appear } from '@/components/ui/appear';
import { BrandHeader } from '@/components/ui/brand-header';
import { ClassPicker } from '@/components/ui/class-picker';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorView } from '@/components/ui/error-view';
import { FormSheet } from '@/components/ui/form-sheet';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Loading } from '@/components/ui/loading';
import { SubjectCard } from '@/components/ui/subject-card';
import { Fonts, FontSizes, MIN_TOUCH_TARGET, Radius, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api, ApiError } from '@/lib/api';
import { useClassRoster } from '@/lib/class-roster';
import type { Subject } from '@/lib/types';

/** Columns in the subjects grid, matching the student app. */
const COLUMNS = 3;

/**
 * The admin's content workspace: the student app's subjects view, one for one,
 * with management affordances layered on top. The class picker is the same
 * synced selector the Dashboard and Students tabs use, so the admin previews
 * exactly the class they are working on.
 */
export default function ContentScreen() {
  const { standards, selectedStandardId, setSelectedStandardId } = useClassRoster();
  const { width } = useWindowDimensions();

  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const tint = useThemeColor({}, 'tint');
  const onTint = useThemeColor({}, 'onTint');
  const headerChip = useThemeColor({}, 'headerChip');
  const headerChipBorder = useThemeColor({}, 'headerChipBorder');
  const border = useThemeColor({}, 'border');
  const background = useThemeColor({}, 'background');

  const fetcher = useCallback(
    (signal: AbortSignal) => api.listAdminSubjects(selectedStandardId as string, { signal }),
    [selectedStandardId],
  );
  const { data, loading, error, refreshing, refetch } = useApi<{ items: Subject[] }>(fetcher, {
    enabled: !!selectedStandardId,
  });

  const subjects = useMemo(() => data?.items ?? [], [data]);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [name, setName] = useState('');
  const [order, setOrder] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // The gutters and the two gaps come off the frame before the split — same
  // measurement the student app's subjects screen uses.
  const cellWidth = (width - 2 * Spacing.lg - (COLUMNS - 1) * Spacing.md) / COLUMNS;

  function openCreate() {
    setName('');
    setOrder(String(nextOrder(subjects)));
    setFieldError(null);
    setFormError(null);
    setSheetOpen(true);
  }

  async function handleCreate() {
    if (!selectedStandardId) return;
    const trimmed = name.trim();
    if (!trimmed) {
      setFieldError('Enter a subject name.');
      return;
    }
    const parsedOrder = Number(order);
    if (!Number.isInteger(parsedOrder) || parsedOrder < 1) {
      setFieldError('Order must be a positive whole number.');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await api.createSubject({ standardId: selectedStandardId, name: trimmed, order: parsedOrder });
      setSheetOpen(false);
      refetch();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Could not create the subject.');
    } finally {
      setSaving(false);
    }
  }

  if (!selectedStandardId) {
    return (
      <ScrollView contentContainerStyle={styles.emptyContent} showsVerticalScrollIndicator={false}>
        <BrandHeader title="Content" compact trailing={<ClassPicker standards={standards} value={selectedStandardId} onChange={setSelectedStandardId} />}>
          <Text style={styles.heading}>Learning content</Text>
          <Text style={styles.subheading}>Pick a class to manage its subjects, units and topics.</Text>
        </BrandHeader>
        <EmptyState icon="school" title="Choose a class" hint="Select a class above to browse and edit its subjects." />
      </ScrollView>
    );
  }

  if (loading) return <Loading label="Loading subjects…" />;
  if (error) return <ErrorView message={error} onRetry={() => refetch()} />;

  return (
    <>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => refetch(true)} tintColor={tint} colors={[tint]} />
        }>
        <BrandHeader
          title="Content"
          compact
          trailing={
            <View style={styles.trailingRow}>
              <ClassPicker standards={standards} value={selectedStandardId} onChange={setSelectedStandardId} />
              <Pressable
                onPress={() => router.push('/manage-classes')}
                accessibilityRole="button"
                accessibilityLabel="Manage classes"
                style={[styles.gear, { backgroundColor: headerChip, borderColor: headerChipBorder }]}>
                <Icon name="pencil" size={16} color={onTint} strokeWidth={2} />
              </Pressable>
            </View>
          }>
          <Text style={styles.heading}>Learning content</Text>
          <Text style={styles.subheading}>Subjects for the selected class, as students see them.</Text>
        </BrandHeader>

        <View style={styles.body}>
          {subjects.length === 0 ? (
            <EmptyState
              icon="book"
              title="No subjects yet"
              hint="Add the first subject for this class to start building its units and topics."
            />
          ) : (
            <View style={styles.grid}>
              {subjects.map((subject, index) => (
                <Appear key={subject.id} delay={Math.min(index, 8) * 50} style={{ width: cellWidth }}>
                  <SubjectCard subject={subject} onPress={() => router.push(`/subject/${subject.id}`)} />
                </Appear>
              ))}
            </View>
          )}

          <Pressable
            onPress={openCreate}
            accessibilityRole="button"
            accessibilityLabel="Add subject"
            style={[styles.addTile, { borderColor: border, backgroundColor: background }]}>
            <View style={[styles.addIcon, { backgroundColor: headerChip }]}>
              <Icon name="plus" size={22} color={tint} strokeWidth={2.2} />
            </View>
            <Text style={[styles.addLabel, { color: muted }]}>Add subject</Text>
          </Pressable>
        </View>
      </ScrollView>

      <FormSheet
        open={sheetOpen}
        title="Add subject"
        submitLabel="Create"
        submitting={saving}
        error={formError}
        onSubmit={handleCreate}
        onClose={() => setSheetOpen(false)}>
        <Input
          label="Subject name"
          value={name}
          onChangeText={(value) => { setName(value); setFieldError(null); }}
          placeholder="e.g. Mathematics"
          error={fieldError}
          autoCapitalize="words"
        />
        <Input
          label="Order"
          value={order}
          onChangeText={setOrder}
          keyboardType="number-pad"
          placeholder="Position among subjects"
          style={styles.orderField}
        />
      </FormSheet>
    </>
  );
}

function nextOrder(subjects: Subject[]): number {
  return subjects.reduce((max, subject) => Math.max(max, subject.order), 0) + 1;
}

const styles = StyleSheet.create({
  emptyContent: {
    paddingBottom: Spacing.xxl,
  },
  content: {
    paddingBottom: Spacing.xxl,
  },
  trailingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  gear: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: Radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  heading: {
    color: 'white',
    fontFamily: Fonts.bold,
    fontSize: FontSizes.subtitle,
    lineHeight: 26,
  },
  subheading: {
    color: 'white',
    fontFamily: Fonts.regular,
    fontSize: FontSizes.caption,
    opacity: 0.86,
    marginTop: 2,
  },
  body: {
    padding: Spacing.lg,
    gap: Spacing.xl,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  addTile: {
    height: 134,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    overflow: 'hidden',
  },
  addIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  addLabel: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.semibold,
  },
  orderField: {
    marginTop: Spacing.lg,
  },
});
