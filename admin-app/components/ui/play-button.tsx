import { StyleSheet, View } from 'react-native';

import { Shadows } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Icon } from './icon';
import { PressableScale } from './pressable-scale';

interface PlayButtonProps {
  onPress?: () => void;
  size?: number;
  /** Icon colour. Defaults to the brand tint. */
  color?: string;
  /** Circle fill. Defaults to white. */
  background?: string;
  /** Optional coloured ring around the circle. */
  ring?: string;
  accessibilityLabel?: string;
}

/** Circular play button with an optional coloured ring, as on course cards. */
export function PlayButton({
  onPress,
  size = 48,
  color,
  background = '#ffffff',
  ring,
  accessibilityLabel = 'Play',
}: PlayButtonProps) {
  const tint = useThemeColor({}, 'tint');
  const shadow = useThemeColor({}, 'shadow');
  const fg = color ?? tint;

  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.9}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.btn,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: background,
          borderColor: ring ?? 'transparent',
          borderWidth: ring ? 2.5 : 0,
        },
        Shadows.floating,
        { shadowColor: shadow },
      ]}>
      <View style={{ marginLeft: size * 0.04 }}>
        <Icon name="play" size={size * 0.42} color={fg} />
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
