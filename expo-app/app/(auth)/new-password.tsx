import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, type TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { FontSizes, Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { authClient } from '@/lib/auth';

type FieldErrors = { password?: string; confirm?: string };

export default function NewPasswordScreen() {
  const { email, code } = useLocalSearchParams<{ email: string; code: string }>();
  const danger = useThemeColor({}, 'danger');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const confirmRef = useRef<TextInput>(null);

  function validate(): boolean {
    const next: FieldErrors = {};
    if (!password) next.password = 'Password is required.';
    else if (password.length < 8) next.password = 'Password must be at least 8 characters.';
    if (password !== confirm) next.confirm = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleReset() {
    setFormError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      const { error: apiError } = await authClient.emailOtp.resetPassword({
        email,
        otp: code,
        password,
      });
      if (apiError) {
        setFormError(
          apiError.message ?? 'Could not reset your password. Request a new code and try again.',
        );
        return;
      }
      // `dismissTo` (not `replace`) so the whole reset flow — forgot-password,
      // verify-reset-code, this screen — is popped off the stack, matching the
      // carousel's exit behavior: Android back on login exits the app instead
      // of walking back into a dead reset flow with a now-consumed code.
      router.dismissTo('/(auth)/login?reset=1');
    } catch {
      setFormError('Unable to reach the auth server. Check your network and API URL.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <ThemedText type="display">New password</ThemedText>
      <ThemedText style={styles.subtitle}>Choose a password you haven&apos;t used before.</ThemedText>

      <View style={styles.form}>
        {formError ? (
          <View
            style={[styles.errorBanner, { backgroundColor: danger + '18', borderColor: danger + '40' }]}>
            <Icon name="x-circle" size={18} color={danger} />
            <ThemedText style={[styles.errorBannerText, { color: danger }]}>{formError}</ThemedText>
          </View>
        ) : null}
        <Input
          label="New password"
          placeholder="At least 8 characters"
          toggleSecure
          textContentType="newPassword"
          autoComplete="new-password"
          returnKeyType="next"
          value={password}
          onChangeText={(v) => {
            setPassword(v);
            if (errors.password) setErrors((e) => ({ ...e, password: undefined }));
            if (formError) setFormError(null);
          }}
          onSubmitEditing={() => confirmRef.current?.focus()}
          error={errors.password}
        />
        <Input
          ref={confirmRef}
          label="Confirm password"
          placeholder="Re-enter your password"
          toggleSecure
          textContentType="newPassword"
          autoComplete="new-password"
          returnKeyType="done"
          value={confirm}
          onChangeText={(v) => {
            setConfirm(v);
            if (errors.confirm) setErrors((e) => ({ ...e, confirm: undefined }));
            if (formError) setFormError(null);
          }}
          onSubmitEditing={handleReset}
          error={errors.confirm}
        />
        <Button title="Update password" size="lg" loading={loading} onPress={handleReset} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  subtitle: { opacity: 0.7, marginBottom: Spacing.lg },
  form: { gap: Spacing.md },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  errorBannerText: {
    flex: 1,
    fontSize: FontSizes.small,
  },
});
