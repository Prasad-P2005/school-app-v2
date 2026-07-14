import { StyleSheet } from 'react-native';

import { Button } from './button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

interface ErrorViewProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorView({ message, onRetry }: ErrorViewProps) {
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle" style={styles.title}>
        Something went wrong
      </ThemedText>
      <ThemedText style={styles.message}>{message}</ThemedText>
      {onRetry ? <Button title="Retry" variant="secondary" onPress={onRetry} /> : null}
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
  title: {
    color: '#dc2626',
  },
  message: {
    textAlign: 'center',
    opacity: 0.7,
  },
});
