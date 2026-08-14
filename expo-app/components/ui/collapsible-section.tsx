import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Fonts, FontSizes, Radius, Sizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Appear } from './appear';
import { Icon } from './icon';
import { PressableScale } from './pressable-scale';

interface CollapsibleSectionProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  /** Whether the section starts expanded. Defaults to true. */
  defaultOpen?: boolean;
  /**
   * Drop the horizontal padding so children (rows with their own dividers) can
   * reach the section's edges. The header keeps its inset.
   */
  flush?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * A panel whose heading toggles its body. Used for the chapter screen's
 * Topics / Tests / Practice groups, each of which collapses independently.
 *
 * The body unmounts while closed so hidden content does not keep fetching or
 * measuring (topic explanations are WebViews), and mounts back in through
 * `Appear` — matching the codebase's imperative, Android-safe entrance pattern.
 */
export function CollapsibleSection({
  title,
  subtitle,
  children,
  defaultOpen = true,
  flush = false,
  style,
}: CollapsibleSectionProps) {
  const card = useThemeColor({}, 'card');
  const border = useThemeColor({}, 'border');
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const icon = useThemeColor({}, 'icon');

  const [open, setOpen] = useState(defaultOpen);

  return (
    <View style={[styles.section, { backgroundColor: card, borderColor: border }, style]}>
      <PressableScale
        onPress={() => setOpen((previous) => !previous)}
        scaleTo={0.99}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${title}${subtitle ? `, ${subtitle}` : ''}`}
        style={styles.header}>
        <View style={styles.headingText}>
          <Text style={[styles.title, { color: text }]}>{title}</Text>
          {subtitle ? <Text style={[styles.subtitle, { color: muted }]}>{subtitle}</Text> : null}
        </View>
        <Icon
          name="chevron-down"
          size={18}
          color={icon}
          style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}
        />
      </PressableScale>

      {open ? (
        <Appear offset={0} style={[styles.body, flush ? styles.bodyFlush : null]}>
          {children}
        </Appear>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    borderRadius: Radius.lg,
    borderWidth: Sizes.fieldBorder,
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  headingText: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: FontSizes.body,
    fontFamily: Fonts.bold,
  },
  subtitle: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.regular,
  },
  body: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  bodyFlush: {
    paddingHorizontal: 0,
  },
});
