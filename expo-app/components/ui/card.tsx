import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Radius, Shadows, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { PressableScale } from './pressable-scale';

interface CardProps {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  /** Override the surface colour (e.g. an accent soft tint). */
  background?: string;
  /** Apply the soft drop shadow (default true). */
  elevated?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

/**
 * Rounded, softly-elevated surface. Pressable cards spring on tap via
 * `PressableScale`. Pass `background` to tint the card with an accent colour.
 */
export function Card({
  children,
  onPress,
  style,
  background,
  elevated = true,
  accessibilityLabel,
  accessibilityHint,
}: CardProps) {
  const card = useThemeColor({}, 'card');
  const shadow = useThemeColor({}, 'shadow');

  const content = (
    <View
      style={[
        styles.card,
        { backgroundColor: background ?? card },
        elevated ? [Shadows.card, { shadowColor: shadow }] : null,
        style,
      ]}>
      {children}
    </View>
  );

  if (onPress) {
    return (
      <PressableScale
        onPress={onPress}
        scaleTo={0.97}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}>
        {content}
      </PressableScale>
    );
  }
  return content;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
});
