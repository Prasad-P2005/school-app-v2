import { useState, type ReactNode } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Fonts, FontSizes, Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Button } from './button';

interface ConfirmSheetProps {
  open: boolean;
  title: string;
  message?: string;
  /** Label for the destructive action. Defaults to "Delete". */
  confirmLabel?: string;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
}

/**
 * Destructive-action confirmation as a bottom sheet, matching the app's sheet
 * anatomy (see `Select`/`ClassPicker`) — the codebase deliberately avoids
 * `Alert.alert` so styling and behaviour stay consistent across platforms.
 */
export function ConfirmSheet({ open, title, message, confirmLabel = 'Delete', onConfirm, onClose }: ConfirmSheetProps) {
  const insets = useSafeAreaInsets();
  const background = useThemeColor({}, 'background');
  const border = useThemeColor({}, 'border');
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const danger = useThemeColor({}, 'danger');

  const [busy, setBusy] = useState(false);

  async function handleConfirm() {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal visible={open} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" />
        <View style={[styles.sheet, { backgroundColor: background, paddingBottom: insets.bottom + Spacing.lg }]}>
          <View style={[styles.handle, { backgroundColor: border }]} />
          <Text style={[styles.title, { color: text }]}>{title}</Text>
          {message ? <Text style={[styles.message, { color: muted }]}>{message}</Text> : null}
          <View style={styles.actions}>
            {busy ? (
              <View style={styles.busy}>
                <ActivityIndicator color={danger} />
              </View>
            ) : (
              <>
                <Button title="Cancel" variant="secondary" onPress={onClose} style={styles.action} />
                <Button title={confirmLabel} variant="danger" icon="trash" onPress={handleConfirm} style={styles.action} />
              </>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

interface FormSheetProps {
  open: boolean;
  title: string;
  submitLabel?: string;
  submitting?: boolean;
  /** Inline form-level error shown above the buttons. */
  error?: string | null;
  onSubmit: () => void;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Bottom-sheet form for small create/edit flows (a class, a subject, a unit).
 * Same sheet anatomy as `Select`; the caller owns field state and validation.
 */
export function FormSheet({
  open,
  title,
  submitLabel = 'Save',
  submitting = false,
  error,
  onSubmit,
  onClose,
  children,
}: FormSheetProps) {
  const insets = useSafeAreaInsets();
  const background = useThemeColor({}, 'background');
  const border = useThemeColor({}, 'border');
  const text = useThemeColor({}, 'text');
  const danger = useThemeColor({}, 'danger');

  return (
    <Modal visible={open} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" />
        <View style={[styles.sheet, { backgroundColor: background, paddingBottom: insets.bottom + Spacing.lg }]}>
          <View style={[styles.handle, { backgroundColor: border }]} />
          <Text style={[styles.title, { color: text }]}>{title}</Text>
          <ScrollView style={styles.fields} keyboardShouldPersistTaps="handled">
            {children}
            {error ? <Text style={[styles.formError, { color: danger }]}>{error}</Text> : null}
          </ScrollView>
          <View style={styles.actions}>
            <Button title="Cancel" variant="secondary" onPress={onClose} disabled={submitting} style={styles.action} />
            <Button title={submitLabel} icon="check" loading={submitting} onPress={onSubmit} style={styles.action} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    maxHeight: '85%',
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    overflow: 'hidden',
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: Radius.pill,
    alignSelf: 'center',
    marginVertical: Spacing.md,
  },
  title: {
    paddingHorizontal: Spacing.screen,
    fontSize: FontSizes.subtitle,
    fontFamily: Fonts.semibold,
  },
  message: {
    paddingHorizontal: Spacing.screen,
    marginTop: Spacing.sm,
    fontSize: FontSizes.small,
    lineHeight: 20,
    fontFamily: Fonts.regular,
  },
  fields: {
    flexGrow: 0,
    flexShrink: 1,
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.lg,
  },
  formError: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.lg,
  },
  action: {
    flex: 1,
  },
  busy: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
});
