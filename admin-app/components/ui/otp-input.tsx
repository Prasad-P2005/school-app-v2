import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Fonts, FontSizes, Radius, Sizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  /** Number of digits in the code. */
  length?: number;
  /** Inline validation error rendered below the boxes. */
  error?: string | null;
  autoFocus?: boolean;
  /** Fired once the last box is filled. */
  onComplete?: (value: string) => void;
}

/**
 * The OTP entry row: one square box per digit, backed by a single hidden
 * `TextInput` so the platform keyboard, paste and SMS autofill all keep working
 * — per-box inputs break autofill and make backspace fiddly.
 *
 * The mockup draws five 52pt boxes across the content width. Boxes here flex
 * instead of taking a fixed width so a six-digit code (what the backend issues)
 * still fits the same gutter; `Sizes.otpBox` caps the height so a wide screen
 * doesn't inflate them.
 */
export function OtpInput({
  value,
  onChange,
  length = 6,
  error,
  autoFocus = false,
  onComplete,
}: OtpInputProps) {
  const field = useThemeColor({}, 'field');
  const fieldBorder = useThemeColor({}, 'fieldBorder');
  const text = useThemeColor({}, 'text');
  const tint = useThemeColor({}, 'tint');
  const danger = useThemeColor({}, 'danger');

  const inputRef = useRef<TextInput>(null);
  const [focused, setFocused] = useState(false);

  const digits = value.split('');
  // The caret sits on the first empty box, or rests on the last one when full.
  const activeIndex = Math.min(value.length, length - 1);

  function handleChange(next: string) {
    const cleaned = next.replace(/\D/g, '').slice(0, length);
    onChange(cleaned);
    if (cleaned.length === length) onComplete?.(cleaned);
  }

  return (
    <View>
      <View style={styles.slot}>
        <Pressable
          onPress={() => inputRef.current?.focus()}
          accessibilityRole="none"
          accessible={false}
          style={styles.row}>
          {Array.from({ length }, (_, i) => {
            const isActive = focused && i === activeIndex;
            return (
              <View
                key={i}
                style={[
                  styles.box,
                  {
                    backgroundColor: field,
                    borderColor: error ? danger : isActive ? tint : fieldBorder,
                    borderWidth: isActive || error ? Sizes.fieldBorderFocus : Sizes.fieldBorder,
                  },
                ]}>
                <Text style={[styles.digit, { color: text }]}>{digits[i] ?? ''}</Text>
              </View>
            );
          })}
        </Pressable>

        {/* Transparent and stretched over the boxes so a tap anywhere focuses
            it and the OS can still anchor autofill / paste UI to the field. */}
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={handleChange}
          keyboardType="number-pad"
          inputMode="numeric"
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
          maxLength={length}
          autoFocus={autoFocus}
          caretHidden
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel="Verification code"
          style={styles.hidden}
        />
      </View>

      {error ? <Text style={[styles.error, { color: danger }]}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  /** Anchors the transparent input to the boxes, not to the error line. */
  slot: {
    position: 'relative',
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  box: {
    flex: 1,
    aspectRatio: 1,
    maxHeight: Sizes.otpBox,
    borderRadius: Radius.md,
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: {
    fontSize: FontSizes.display,
    fontFamily: Fonts.semibold,
  },
  hidden: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0,
  },
  error: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
});
