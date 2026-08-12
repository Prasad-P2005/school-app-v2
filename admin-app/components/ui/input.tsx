import { forwardRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { Fonts, FontSizes, Radius, Sizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Icon } from './icon';

interface InputProps extends TextInputProps {
  /** Persistent field label rendered above the input. */
  label?: string;
  /** Inline validation error rendered below the input (in the danger color). */
  error?: string | null;
  /** When true, renders a show/hide password toggle and manages secure entry. */
  toggleSecure?: boolean;
}

/**
 * The canonical text field: a bold label above a white, hairline-bordered
 * control. Focus thickens the border to the brand tint rather than changing
 * the box size, so nothing reflows as the user tabs through a form.
 */
export const Input = forwardRef<TextInput, InputProps>(function Input(
  { label, error, toggleSecure = false, secureTextEntry, style, accessibilityLabel, onFocus, onBlur, ...props },
  ref,
) {
  const field = useThemeColor({}, 'field');
  const fieldBorder = useThemeColor({}, 'fieldBorder');
  const labelColor = useThemeColor({}, 'label');
  const placeholder = useThemeColor({}, 'placeholder');
  const text = useThemeColor({}, 'text');
  const danger = useThemeColor({}, 'danger');
  const tint = useThemeColor({}, 'tint');

  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);
  const isSecure = toggleSecure ? hidden : secureTextEntry;

  const borderColor = error ? danger : focused ? tint : fieldBorder;
  const borderWidth = focused || error ? Sizes.fieldBorderFocus : Sizes.fieldBorder;

  return (
    <View>
      {label ? (
        <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
      ) : null}
      <View style={styles.inputRow}>
        <TextInput
          ref={ref}
          placeholderTextColor={placeholder}
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel={accessibilityLabel ?? label}
          secureTextEntry={isSecure}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            styles.input,
            toggleSecure ? styles.inputWithToggle : null,
            { backgroundColor: field, color: text, borderColor, borderWidth },
            style,
          ]}
          {...props}
        />
        {toggleSecure ? (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            style={styles.toggle}>
            <Icon name={hidden ? 'eye' : 'eye-off'} size={18} color={placeholder} />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={[styles.error, { color: danger }]}>{error}</Text> : null}
    </View>
  );
});

const styles = StyleSheet.create({
  label: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.bold,
    marginBottom: Spacing.sm,
  },
  inputRow: {
    position: 'relative',
    justifyContent: 'center',
  },
  input: {
    height: Sizes.field,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 0,
    fontSize: FontSizes.body,
    fontFamily: Fonts.regular,
  },
  inputWithToggle: {
    paddingRight: 48,
  },
  toggle: {
    position: 'absolute',
    right: Spacing.xs,
    height: '100%',
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
    marginTop: Spacing.xs,
  },
});
