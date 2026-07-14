import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { useThemeColor } from '@/hooks/use-theme-color';

export function Input(props: TextInputProps) {
  const background = useThemeColor({}, 'background');
  const text = useThemeColor({}, 'text');
  const icon = useThemeColor({}, 'icon');

  return (
    <TextInput
      placeholderTextColor={icon}
      autoCapitalize="none"
      autoCorrect={false}
      style={[styles.input, { backgroundColor: background, color: text, borderColor: `${icon}33` }]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
  },
});
