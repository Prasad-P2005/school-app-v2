import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Appear } from '@/components/ui/appear';
import { Button } from '@/components/ui/button';
import { ConfirmSheet, FormSheet } from '@/components/ui/form-sheet';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Loading } from '@/components/ui/loading';
import { Panel } from '@/components/ui/panel';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Fonts, FontSizes, MIN_TOUCH_TARGET, Radius, Sizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api, ApiError } from '@/lib/api';
import { useClassRoster } from '@/lib/class-roster';
import type { Standard } from '@/lib/types';

/**
 * Class (standard) management: the flat list of classes with create, rename and
 * delete. Deleting a class that still has enrolled students fails with a
 * ConflictError from the database's restrict rule — surfaced verbatim here.
 */
export default function ManageClassesScreen() {
  const { standards, loading, refetch } = useClassRoster();

  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const border = useThemeColor({}, 'border');
  const iconColor = useThemeColor({}, 'icon');
  const danger = useThemeColor({}, 'danger');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Standard | null>(null);
  const [name, setName] = useState('');
  const [order, setOrder] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState<Standard | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  function openCreate() {
    setEditing(null);
    setName('');
    setOrder(String(nextOrder(standards)));
    setFieldError(null);
    setFormError(null);
    setFormOpen(true);
  }

  function openEdit(standard: Standard) {
    setEditing(standard);
    setName(standard.name);
    setOrder(String(standard.order));
    setFieldError(null);
    setFormError(null);
    setFormOpen(true);
  }

  async function handleSubmit() {
    const trimmed = name.trim();
    if (!trimmed) {
      setFieldError('Enter a class name.');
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
      if (editing) await api.updateStandard(editing.id, { name: trimmed, order: parsedOrder });
      else await api.createStandard({ name: trimmed, order: parsedOrder });
      setFormOpen(false);
      refetch();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Could not save the class.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setDeleteError(null);
    try {
      await api.deleteStandard(deleting.id);
      setDeleting(null);
      refetch();
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.message : 'Could not delete the class.');
    }
  }

  if (loading) return <Loading label="Loading classes…" />;

  return (
    <Screen bleed>
      <ScreenHeader
        title="Classes"
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/content'))}
      />

      <View style={styles.body}>
        <Panel flush>
          {standards.length === 0 ? (
            <Text style={[styles.emptyText, { color: muted }]}>No classes yet. Add the first one.</Text>
          ) : (
            standards.map((standard, index) => (
              <Appear key={standard.id} delay={Math.min(index, 8) * 40}>
                <View
                  style={[
                    styles.row,
                    index === 0 ? null : { borderTopColor: border, borderTopWidth: Sizes.fieldBorder },
                  ]}>
                  <View style={styles.rowText}>
                    <Text style={[styles.rowTitle, { color: text }]} numberOfLines={1}>
                      {standard.name}
                    </Text>
                    <Text style={[styles.rowMeta, { color: muted }]}>Order {standard.order}</Text>
                  </View>
                  <PressableScale
                    onPress={() => openEdit(standard)}
                    scaleTo={0.9}
                    hitSlop={6}
                    accessibilityRole="button"
                    accessibilityLabel={`Edit ${standard.name}`}
                    style={styles.rowButton}>
                    <Icon name="pencil" size={18} color={iconColor} strokeWidth={2} />
                  </PressableScale>
                  <PressableScale
                    onPress={() => { setDeleting(standard); setDeleteError(null); }}
                    scaleTo={0.9}
                    hitSlop={6}
                    accessibilityRole="button"
                    accessibilityLabel={`Delete ${standard.name}`}
                    style={styles.rowButton}>
                    <Icon name="trash" size={18} color={danger} strokeWidth={2} />
                  </PressableScale>
                </View>
              </Appear>
            ))
          )}
        </Panel>

        <Button title="Add class" icon="plus" onPress={openCreate} />
      </View>

      <FormSheet
        open={formOpen}
        title={editing ? 'Edit class' : 'Add class'}
        submitLabel={editing ? 'Save' : 'Create'}
        submitting={saving}
        error={formError}
        onSubmit={handleSubmit}
        onClose={() => setFormOpen(false)}>
        <Input
          label="Class name"
          value={name}
          onChangeText={(value) => { setName(value); setFieldError(null); }}
          placeholder="e.g. Class 2"
          error={fieldError}
          autoCapitalize="words"
        />
        <Input
          label="Order"
          value={order}
          onChangeText={setOrder}
          keyboardType="number-pad"
          placeholder="Position among classes"
          style={styles.fieldGap}
        />
      </FormSheet>

      <ConfirmSheet
        open={!!deleting}
        title={`Delete ${deleting?.name ?? 'class'}?`}
        message={deleteError ?? 'Students enrolled in this class will keep their profiles; you cannot delete a class that still has students.'}
        onConfirm={handleDelete}
        onClose={() => { setDeleting(null); setDeleteError(null); }}
      />
    </Screen>
  );
}

function nextOrder(standards: Standard[]): number {
  return standards.reduce((max, standard) => Math.max(max, standard.order), 0) + 1;
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    gap: Spacing.lg,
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
    fontSize: FontSizes.body,
    fontFamily: Fonts.semibold,
  },
  rowMeta: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.regular,
  },
  rowButton: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  emptyText: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
  },
  fieldGap: {
    marginTop: Spacing.lg,
  },
});
