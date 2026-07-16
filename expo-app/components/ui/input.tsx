import { forwardRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Fonts, FontSizes, MIN_TOUCH_TARGET, Radius, Spacing } from '@/constants/theme';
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

export const Input = forwardRef<TextInput, InputProps>(function Input(
  { label, error, toggleSecure = false, secureTextEntry, style, accessibilityLabel, onFocus, onBlur, ...props },
  ref,
) {
  const surface = useThemeColor({}, 'surface');
  const text = useThemeColor({}, 'text');
  const icon = useThemeColor({}, 'icon');
  const danger = useThemeColor({}, 'danger');
  const tint = useThemeColor({}, 'tint');

  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);
  const isSecure = toggleSecure ? hidden : secureTextEntry;
  const borderColor = error ? danger : focused ? tint : 'transparent';

  return (
    <View style={styles.wrap}>
      {label ? (
        <ThemedText style={styles.label} type="small">
          {label}
        </ThemedText>
      ) : null}
      <View style={styles.inputRow}>
        <TextInput
          ref={ref}
          placeholderTextColor={icon}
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
            { backgroundColor: surface, color: text, borderColor },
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
            <Icon name={hidden ? 'eye' : 'eye-off'} size={20} color={icon} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <ThemedText type="small" style={[styles.error, { color: danger }]}>
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    gap: Spacing.xs,
  },
  label: {
    opacity: 0.8,
    marginLeft: Spacing.xs,
  },
  inputRow: {
    position: 'relative',
    justifyContent: 'center',
  },
  input: {
    height: 54,
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1.5,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.lg,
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
    marginTop: 2,
    marginLeft: Spacing.xs,
  },
});
