import type { ReactNode } from 'react';
import { StyleSheet, type ScrollViewProps, ScrollView } from 'react-native';

import { ThemedView } from '@/components/themed-view';

interface ScreenProps extends ScrollViewProps {
  children: ReactNode;
  /** Render an inline (non-scrollable) centred layout instead of a scroll view. */
  centered?: boolean;
}

/**
 * Standard screen scaffold: applies the themed background and consistent
 * horizontal padding. Use `centered` for loading/error/empty states.
 */
export function Screen({ children, centered = false, contentContainerStyle, ...rest }: ScreenProps) {
  if (centered) {
    return <ThemedView style={[styles.centered, contentContainerStyle]}>{children}</ThemedView>;
  }
  return (
    <ScrollView contentContainerStyle={[styles.scroll, contentContainerStyle]} {...rest}>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 16,
    paddingBottom: 32,
    gap: 8,
  },
  centered: {
    flex: 1,
    padding: 16,
  },
});
