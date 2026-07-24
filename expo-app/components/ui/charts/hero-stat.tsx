import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Fonts, Spacing } from '@/constants/theme';

interface HeroStatProps {
  /** The big figure, already formatted (e.g. "82%", "12 days"). */
  value: string;
  /** Small supporting caption underneath (e.g. "across 6 tests"). */
  caption: string;
}

/**
 * Large hero figure + small caption. Shared by the two charts that lead with
 * one headline number (score trend, streak) so the type scale stays identical
 * between them.
 */
export function HeroStat({ value, caption }: HeroStatProps) {
  return (
    <View style={styles.container}>
      <ThemedText style={styles.value}>{value}</ThemedText>
      <ThemedText type="small" style={styles.caption}>
        {caption}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  value: {
    fontSize: 48,
    lineHeight: 52,
    fontFamily: Fonts.bold,
  },
  caption: {
    opacity: 0.6,
    marginTop: 2,
  },
});
