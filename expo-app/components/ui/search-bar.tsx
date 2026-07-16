import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Fonts, FontSizes, Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Icon } from './icon';

interface SearchBarProps extends TextInputProps {
  placeholder?: string;
}

/** Pill search field with a leading search icon. */
export function SearchBar({ placeholder = 'Search', style, ...props }: SearchBarProps) {
  const surface = useThemeColor({}, 'surface');
  const icon = useThemeColor({}, 'icon');
  const text = useThemeColor({}, 'text');

  return (
    <View style={[styles.wrap, { backgroundColor: surface }]}>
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
    height: 52,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: FontSizes.body,
    fontFamily: Fonts.regular,
  },
});
