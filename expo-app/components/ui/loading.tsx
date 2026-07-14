import { ActivityIndicator, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';

export function Loading({ label = 'Loading…' }: { label?: string }) {
  const tint = useThemeColor({}, 'tint');
  return (
    <ThemedView style={styles.container}>
      <ActivityIndicator size="large" color={tint} />
      <ThemedText style={styles.label}>{label}</ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  label: {
    opacity: 0.7,
  },
});
