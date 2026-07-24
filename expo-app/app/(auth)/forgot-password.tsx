import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { FontSizes, Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { authClient } from '@/lib/auth';

// Simple shape check, not an RFC-complete regex — just enough to catch typos
// like a missing "@" or a missing TLD before we bother the server.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordScreen() {
  const danger = useThemeColor({}, 'danger');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSend() {
    // The button and the field's `onSubmitEditing` can both fire this, and a
    // second run costs the user a duplicate OTP email *and* a duplicate
    // verify-reset-code screen on the stack (each success pushes one).
    if (loading) return;
    const trimmed = email.trim();
    if (!trimmed) {
      setError('Email is required.');
      return;
    }
    if (!EMAIL_PATTERN.test(trimmed)) {
      setError('Enter a valid email address.');
      return;
    }
    setError(null);
    setFormError(null);
    setLoading(true);
    try {
      const { error: apiError } = await authClient.emailOtp.requestPasswordReset({ email: trimmed });
      // The endpoint answers success for unknown addresses on purpose, so a 4xx
      // here (other than the rate limiter) must still be treated as success —
      // surfacing it would leak whether the account exists. A 5xx carries no
      // such signal (it says "our server broke", not "no such account"), so it's
      // safe, and necessary, to show it instead of pretending the email sent.
      if (apiError?.status === 429) {
        setFormError('Too many attempts. Please try again later.');
        return;
      }
      if (apiError && apiError.status >= 500) {
        setFormError('Something went wrong. Please try again.');
        return;
      }
      router.push({ pathname: '/(auth)/verify-reset-code', params: { email: trimmed } });
    } catch {
      setFormError('Unable to reach the auth server. Check your network and API URL.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <ThemedText type="display">Forgot password</ThemedText>
      <ThemedText style={styles.subtitle}>
        Enter the email on your account and we&apos;ll send a 6-digit code.
      </ThemedText>

      <View style={styles.form}>
        {formError ? (
          <View style={[styles.errorBanner, { backgroundColor: danger + '18', borderColor: danger + '40' }]}>
            <Icon name="x-circle" size={18} color={danger} />
            <ThemedText style={[styles.errorBannerText, { color: danger }]}>{formError}</ThemedText>
          </View>
        ) : null}
        <Input
          label="Email"
          placeholder="you@example.com"
          keyboardType="email-address"
          textContentType="emailAddress"
          autoComplete="email"
          returnKeyType="done"
          editable={!loading}
          value={email}
          onChangeText={(v) => {
            setEmail(v);
            if (error) setError(null);
            if (formError) setFormError(null);
          }}
          onSubmitEditing={handleSend}
          error={error}
        />
        <Button title="Send code" size="lg" loading={loading} onPress={handleSend} />
      </View>

      <ThemedText type="small" style={styles.note}>
        If that email is registered, we&apos;ll send a code. It won&apos;t stay valid for long, so use it soon.
      </ThemedText>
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
  note: { opacity: 0.6, marginTop: Spacing.xl, textAlign: 'center' },
});
