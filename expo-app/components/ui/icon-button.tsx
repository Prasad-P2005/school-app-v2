import { StyleSheet } from 'react-native';

import { Radius, Shadows } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';

interface IconButtonProps {
  name: IconName;
  onPress?: () => void;
  size?: number;
  color?: string;
  background?: string;
  /** Apply the soft drop shadow (default true). */
  elevated?: boolean;
  accessibilityLabel: string;
}

/** Rounded-square icon button (e.g. back / share on immersive screens). */
export function IconButton({
  name,
  onPress,
  size = 44,
  color,
  background,
  elevated = true,
  accessibilityLabel,
}: IconButtonProps) {
  const card = useThemeColor({}, 'card');
  const text = useThemeColor({}, 'text');
  const shadow = useThemeColor({}, 'shadow');

  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.9}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.btn,
        { width: size, height: size, borderRadius: Radius.lg, backgroundColor: background ?? card },
        elevated ? [Shadows.card, { shadowColor: shadow }] : null,
      ]}>
      <Icon name={name} size={Math.round(size * 0.5)} color={color ?? text} strokeWidth={2.2} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
