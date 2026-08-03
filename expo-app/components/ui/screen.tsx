import type { ReactNode } from 'react';
import { RefreshControl, StyleSheet, type ScrollViewProps } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

interface ScreenProps extends ScrollViewProps {
  children: ReactNode;
  /** Render an inline (non-scrollable) centred layout instead of a scroll view. */
  centered?: boolean;
  /** When true, respect the top safe-area inset (use on headerless screens). */
  edgeTop?: boolean;
  /**
   * Drop the horizontal gutter and top padding so content can run full-bleed
   * (hero illustrations). The screen then owns its own padding — wrap inner
   * sections in a `paddingHorizontal: Spacing.screen` view.
   */
  bleed?: boolean;
  /** Pull-to-refresh handler. When provided a RefreshControl is wired up. */
  onRefresh?: () => void;
  /** Whether a pull-to-refresh is currently in progress. */
  refreshing?: boolean;
}

/**
 * Standard screen scaffold: applies the themed background, consistent padding
 * and safe-area insets. `edgeToEdgeEnabled` in app.json draws content under the
 * system bars, so we always pad the bottom inset and optionally the top inset
 * on headerless screens. Use `centered` for loading/error/empty states.
 */
export function Screen({
  children,
  centered = false,
  edgeTop = false,
  bleed = false,
  onRefresh,
  refreshing = false,
  contentContainerStyle,
  ...rest
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const tint = useThemeColor({}, 'tint');

  const insetStyle = {
    paddingTop: bleed ? 0 : edgeTop ? insets.top + Spacing.lg : Spacing.lg,
    paddingBottom: insets.bottom + Spacing.xxl,
    ...(bleed ? { paddingHorizontal: 0, gap: 0 } : null),
  };

  if (centered) {
    return (
      <ThemedView style={[styles.centered, insetStyle, contentContainerStyle]}>{children}</ThemedView>
    );
  }
  return (
    <KeyboardAwareScrollView
      style={styles.flex}
      bottomOffset={24}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      contentContainerStyle={[styles.scroll, insetStyle, contentContainerStyle]}
      refreshControl={
        onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={tint} colors={[tint]} /> : undefined
      }
      {...rest}>
      {children}
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: Spacing.screen,
    gap: Spacing.sm,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.screen,
    gap: Spacing.md,
  },
});
