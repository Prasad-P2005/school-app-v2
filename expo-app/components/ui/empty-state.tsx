import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Icon, type IconName } from './icon';

interface EmptyStateProps {
  title: string;
  hint?: string;
  icon?: IconName;
}

/** Unified empty-state block: icon chip + title + optional hint. */
export function EmptyState({ title, hint, icon = 'inbox' }: EmptyStateProps) {
  const iconColor = useThemeColor({}, 'icon');
  const surface = useThemeColor({}, 'surface');
  return (
    <View style={styles.container} accessibilityRole="text">
      <View style={[styles.badge, { backgroundColor: surface }]}>
        <Icon name={icon} size={40} color={iconColor} strokeWidth={1.8} />
      </View>
      <ThemedText type="subtitle">{title}</ThemedText>
      {hint ? <ThemedText style={styles.hint}>{hint}</ThemedText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.xl,
  },
  badge: {
    width: 88,
    height: 88,
    borderRadius: Radius.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  hint: {
    textAlign: 'center',
    opacity: 0.7,
  },
});
