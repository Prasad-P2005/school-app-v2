import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Icon, type IconName } from './icon';

interface SectionHeaderProps {
  title: string;
  /** Optional trailing action link (e.g. "See all"). */
  actionLabel?: string;
  onAction?: () => void;
  icon?: IconName;
}

export function SectionHeader({ title, actionLabel, onAction, icon }: SectionHeaderProps) {
  const tint = useThemeColor({}, 'tint');
  const iconColor = useThemeColor({}, 'icon');

  return (
    <View style={styles.row}>
      <View style={styles.titleRow}>
        {icon ? <Icon name={icon} size={20} color={iconColor} strokeWidth={2.2} /> : null}
        <ThemedText type="subtitle">{title}</ThemedText>
      </View>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={8} accessibilityRole="button" accessibilityLabel={actionLabel}>
          <ThemedText type="link" style={{ color: tint }}>
            {actionLabel}
          </ThemedText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
});
