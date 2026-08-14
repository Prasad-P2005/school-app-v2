import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Appear } from '@/components/ui/appear';
import { Icon } from '@/components/ui/icon';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Fonts, FontSizes, Radius, Sizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

interface CollapsibleSectionProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  defaultOpen?: boolean;
  /** Drop the body's horizontal padding so rows with dividers reach the edges. */
  flush?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * A rounded card whose header toggles the body — ported from the student app so
 * the admin's unit screen matches it exactly. The body unmounts when closed
 * (hidden WebViews must not keep measuring) and remounts through an Android-safe
 * `<Appear>` fade.
 */
export function CollapsibleSection({ title, subtitle, children, defaultOpen = true, flush = false, style }: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  const card = useThemeColor({}, 'card');
  const border = useThemeColor({}, 'border');
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const icon = useThemeColor({}, 'icon');

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: card, borderColor: border, borderWidth: Sizes.fieldBorder },
        style,
      ]}>
      <PressableScale
        onPress={() => setOpen((value) => !value)}
        scaleTo={0.99}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={title}
        style={[styles.header, flush ? styles.headerFlush : null]}>
        <View style={styles.headerText}>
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
        <Appear offset={0} style={flush ? null : styles.body}>
          {children}
        </Appear>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    padding: Spacing.lg,
  },
  headerFlush: {
    paddingHorizontal: Spacing.lg,
  },
  headerText: {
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
    paddingBottom: Spacing.lg,
  },
});
