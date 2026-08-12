import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Fonts, FontSizes, Radius, Sizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

interface PanelProps {
  children: ReactNode;
  /** Optional heading drawn inside the panel, above the content. */
  title?: string;
  /** Supporting line under the title. */
  subtitle?: string;
  /**
   * Drop the horizontal padding so children (rows with their own dividers) can
   * reach the panel's edges. The heading keeps its inset — a title flush
   * against the border reads as a mistake.
   */
  flush?: boolean;
  /**
   * Tighter padding and a smaller heading, for screens that stack several
   * panels (the analytics charts) where the default reads oversized.
   */
  dense?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * The app shell's content container: a flat `card` surface with a hairline
 * border and no shadow, matching the mint and cream cards on the home screen.
 *
 * This design is flat — elevation is reserved for genuinely floating things
 * (dialogs), so panels get a border rather than a drop shadow.
 */
export function Panel({ children, title, subtitle, flush = false, dense = false, style }: PanelProps) {
  const card = useThemeColor({}, 'card');
  const border = useThemeColor({}, 'border');
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');

  return (
    <View
      style={[
        styles.panel,
        dense ? styles.panelDense : null,
        { backgroundColor: card, borderColor: border },
        flush ? styles.flush : null,
        style,
      ]}>
      {title ? (
        <View
          style={[
            styles.heading,
            dense ? styles.headingDense : null,
            flush ? styles.headingInset : null,
          ]}>
          <Text style={[styles.title, dense ? styles.titleDense : null, { color: text }]}>{title}</Text>
          {subtitle ? <Text style={[styles.subtitle, { color: muted }]}>{subtitle}</Text> : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderRadius: Radius.lg,
    borderWidth: Sizes.fieldBorder,
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
    padding: Spacing.lg,
  },
  panelDense: {
    padding: Spacing.md,
  },
  flush: {
    paddingHorizontal: 0,
  },
  heading: {
    marginBottom: Spacing.lg,
  },
  headingDense: {
    marginBottom: Spacing.md,
  },
  headingInset: {
    paddingHorizontal: Spacing.lg,
  },
  title: {
    fontSize: FontSizes.body,
    fontFamily: Fonts.bold,
  },
  titleDense: {
    fontSize: FontSizes.small,
  },
  subtitle: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.regular,
    marginTop: 2,
  },
});
