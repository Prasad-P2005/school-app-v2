import { Redirect, router } from 'expo-router';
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
import { clearResetSession, getResetSession } from '@/lib/reset-session';

type FieldErrors = { password?: string; confirm?: string };

export default function NewPasswordScreen() {
  // Read the in-memory store once, on mount — the code arrives from
  // verify-reset-code that way rather than as a route param, which on web would
  // park a live reset credential in the address bar. Snapshotting it matters:
  // `handleReset` clears the store as soon as the code is spent, and re-reading
  // every render would turn that clear into a redirect fired out from under the
  // navigation we're already performing.
  const [session] = useState(getResetSession);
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
    // Re-entrancy guard. Both the button and the confirm field's
    // `onSubmitEditing` call this, and the OTP is single-use: a second request
    // spends a code the server has already consumed, and if that duplicate
    // response lands last the user is told the reset failed for a password that
    // did in fact change. (`session` is null only on a cold deep-link, which the
    // redirect below handles before the form is ever rendered.)
    if (loading || !session) return;
    setFormError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      const { error: apiError } = await authClient.emailOtp.resetPassword({
        email: session.email,
        otp: session.code,
        password,
      });
      // Success or failure, assume this request spent the code — we can't tell
      // from here, and holding a possibly-dead credential buys nothing. Dropping
      // it keeps it out of memory and stops a retry replaying it; the error copy
      // already points at requesting a fresh code.
      clearResetSession();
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

  // Cold deep-link, or a browser reload that wiped module scope: there is no
  // verified code to spend, so the form below could only ever fail. Send the
  // user back to the start of the flow instead of showing it to them.
  if (!session) return <Redirect href="/(auth)/forgot-password" />;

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
          editable={!loading}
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
          editable={!loading}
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
