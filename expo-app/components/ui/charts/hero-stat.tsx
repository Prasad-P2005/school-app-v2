import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Fonts, FontSizes, Spacing } from '@/constants/theme';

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
    marginBottom: Spacing.sm,
  },
  // `display` (22) rather than the 48pt literal this started as: the figure
  // still leads the card, but it reads as a heading on it, not a billboard.
  value: {
    fontSize: FontSizes.display,
    lineHeight: 28,
    fontFamily: Fonts.bold,
  },
  caption: {
    fontSize: FontSizes.caption,
    opacity: 0.6,
    marginTop: 2,
  },
});
