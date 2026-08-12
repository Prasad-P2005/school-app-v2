import { StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';

import { Fonts, FontSizes, MIN_TOUCH_TARGET, Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Icon } from './icon';

interface SearchBarProps extends TextInputProps {
  placeholder?: string;
  /** Wrapper style — use it to size or inset the field. */
  containerStyle?: StyleProp<ViewStyle>;
}

/**
 * Pill search field with a leading glyph, filled in the pale lavender the
 * mockups use both inside the plum home header and on white screens. One fill
 * for both because the field always sits on a light surface once it is on the
 * header's own band.
 */
export function SearchBar({ placeholder = 'Search', style, containerStyle, ...props }: SearchBarProps) {
  const field = useThemeColor({}, 'searchField');
  const icon = useThemeColor({}, 'icon');
  const text = useThemeColor({}, 'text');

  return (
    <View style={[styles.wrap, { backgroundColor: field }, containerStyle]}>
      <Icon name="search" size={20} color={icon} strokeWidth={2} />
      <TextInput
        placeholder={placeholder}
        placeholderTextColor={icon}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel={placeholder}
        style={[styles.input, { color: text }, style]}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    // The mockup draws 36; a search field is tappable, so it clears the floor.
    height: MIN_TOUCH_TARGET,
    borderRadius: Radius.pill,
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
    paddingHorizontal: Spacing.lg,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: FontSizes.body,
    fontFamily: Fonts.regular,
  },
});
