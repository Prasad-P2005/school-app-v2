import { Link } from 'expo-router';
import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  type TextInput,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { GoogleLogo } from '@/components/ui/google-logo';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { FontSizes, Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { authClient } from '@/lib/auth';
import { API_BASE_URL } from '@/lib/config';

export default function LoginScreen() {
  const tint = useThemeColor({}, 'tint');
  const onTint = useThemeColor({}, 'onTint');
  const background = useThemeColor({}, 'background');
  const surface = useThemeColor({}, 'surface');
  const danger = useThemeColor({}, 'danger');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);

  const passwordRef = useRef<TextInput>(null);

  function validate() {
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) next.email = 'Email is required.';
    if (!password) next.password = 'Password is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleEmailSignIn() {
    setFormError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      const { error } = await authClient.signIn.email({ email: email.trim(), password });
      if (error) {
        setFormError(error.message ?? 'Please check your credentials and try again.');
      }
    } catch {
      setFormError('Unable to reach the auth server. Check your network and API URL.');
    } finally {
      setLoading(false);
    }
    // The root auth gate observes the new session and redirects to (tabs).
  }

  async function handleSocial(provider: 'google') {
    setFormError(null);
    setSocialLoading(provider);
    try {
      const { error } = await authClient.signIn.social({ provider, callbackURL: '/' });
      if (error) {
        setFormError(
          error.message ??
            'Make sure the provider is configured on the backend (GOOGLE_CLIENT_ID / GITHUB_CLIENT_ID).',
        );
      }
    } catch {
      setFormError('Unable to reach the auth server. Check your network and API URL.');
    } finally {
      setSocialLoading(null);
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive">
        <View style={styles.header}>
          <View style={[styles.logo, { backgroundColor: tint }]}>
            <Icon name="school" size={30} color={onTint} strokeWidth={2} />
          </View>
          <ThemedText type="display">Welcome back</ThemedText>
          <ThemedText style={styles.subtitle}>Sign in to continue learning</ThemedText>
        </View>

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
            returnKeyType="next"
            value={email}
            onChangeText={(v) => {
              setEmail(v);
              if (errors.email) setErrors((e) => ({ ...e, email: undefined }));
              if (formError) setFormError(null);
            }}
            onSubmitEditing={() => passwordRef.current?.focus()}
            error={errors.email}
          />
          <Input
            ref={passwordRef}
            label="Password"
            placeholder="Your password"
            toggleSecure
            textContentType="password"
            autoComplete="current-password"
            returnKeyType="done"
            value={password}
            onChangeText={(v) => {
              setPassword(v);
              if (errors.password) setErrors((e) => ({ ...e, password: undefined }));
              if (formError) setFormError(null);
            }}
            onSubmitEditing={handleEmailSignIn}
            error={errors.password}
          />

          <Button title="Sign in" size="lg" loading={loading} onPress={handleEmailSignIn} style={styles.submit} />
        </View>

        <View style={styles.divider}>
          <View style={[styles.line, { backgroundColor: surface }]} />
          <ThemedText type="small" style={styles.orText}>
            or
          </ThemedText>
          <View style={[styles.line, { backgroundColor: surface }]} />
        </View>

        <Button
          title="Continue with Google"
          variant="social"
          leading={<GoogleLogo size={20} />}
          loading={socialLoading === 'google'}
          disabled={socialLoading !== null}
          onPress={() => handleSocial('google')}
        />

        <View style={styles.footer}>
          <ThemedText style={styles.footerText}>Don&apos;t have an account? </ThemedText>
          <Link href="/(auth)/signup" push>
            <ThemedText type="link">Sign up</ThemedText>
          </Link>
        </View>

        {__DEV__ ? (
          <ThemedText type="caption" style={styles.hint} numberOfLines={1}>
            API: {API_BASE_URL}
          </ThemedText>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  header: {
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  subtitle: {
    opacity: 0.7,
  },
  form: {
    gap: Spacing.md,
  },
  submit: {
    marginTop: Spacing.sm,
  },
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
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  line: {
    flex: 1,
    height: 1.5,
  },
  orText: {
    opacity: 0.6,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  footerText: {
    opacity: 0.8,
  },
  hint: {
    textAlign: 'center',
    opacity: 0.5,
  },
});
