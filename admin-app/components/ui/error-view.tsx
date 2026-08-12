import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Button } from './button';
import { Icon } from './icon';

interface ErrorViewProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorView({ message, onRetry }: ErrorViewProps) {
  const danger = useThemeColor({}, 'danger');
  const surface = useThemeColor({}, 'surface');
  return (
    <ThemedView style={styles.container} accessibilityRole="alert">
      <View style={[styles.badge, { backgroundColor: surface }]}>
        <Icon name="alert" size={40} color={danger} strokeWidth={2} />
      </View>
      <ThemedText type="subtitle">Something went wrong</ThemedText>
      <ThemedText style={styles.message}>{message}</ThemedText>
      {onRetry ? <Button title="Try again" variant="secondary" icon="refresh" onPress={onRetry} /> : null}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    padding: Spacing.xl,
  },
  badge: {
    width: 88,
    height: 88,
    borderRadius: Radius.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  message: {
    textAlign: 'center',
    opacity: 0.7,
  },
});
