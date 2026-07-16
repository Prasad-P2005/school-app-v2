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

type FieldErrors = { name?: string; email?: string; password?: string; confirm?: string };

export default function SignupScreen() {
  const tint = useThemeColor({}, 'tint');
  const onTint = useThemeColor({}, 'onTint');
  const background = useThemeColor({}, 'background');
  const surface = useThemeColor({}, 'surface');
  const danger = useThemeColor({}, 'danger');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);

  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);

  function clearError(field: keyof FieldErrors) {
    setErrors((e) => (e[field] ? { ...e, [field]: undefined } : e));
    if (formError) setFormError(null);
  }

  function validate(): boolean {
    const next: FieldErrors = {};
    if (!name.trim()) next.name = 'Full name is required.';
    if (!email.trim()) next.email = 'Email is required.';
    if (!password) next.password = 'Password is required.';
    else if (password.length < 8) next.password = 'Password must be at least 8 characters.';
    if (password !== confirm) next.confirm = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleEmailSignUp() {
    setFormError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      const { error } = await authClient.signUp.email({
        email: email.trim(),
        password,
        name: name.trim(),
      });
      if (error) {
        setFormError(error.message ?? 'Could not create your account.');
      }
    } catch {
      setFormError('Unable to reach the auth server. Check your network and API URL.');
    } finally {
      setLoading(false);
    }
    // Auto sign-in happens by default; the root gate redirects to (tabs).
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
            <Icon name="sparkles" size={30} color={onTint} strokeWidth={2} />
          </View>
          <ThemedText type="display">Create account</ThemedText>
          <ThemedText style={styles.subtitle}>Start your learning journey</ThemedText>
        </View>

        <View style={styles.form}>
          {formError ? (
            <View style={[styles.errorBanner, { backgroundColor: danger + '18', borderColor: danger + '40' }]}>
              <Icon name="x-circle" size={18} color={danger} />
              <ThemedText style={[styles.errorBannerText, { color: danger }]}>{formError}</ThemedText>
            </View>
          ) : null}
          <Input
            label="Full name"
            placeholder="Jane Doe"
            textContentType="name"
            autoComplete="name"
            autoCapitalize="words"
            returnKeyType="next"
            value={name}
            onChangeText={(v) => {
              setName(v);
              clearError('name');
            }}
            onSubmitEditing={() => emailRef.current?.focus()}
            error={errors.name}
          />
          <Input
            ref={emailRef}
            label="Email"
            placeholder="you@example.com"
            keyboardType="email-address"
            textContentType="emailAddress"
            autoComplete="email"
            returnKeyType="next"
            value={email}
            onChangeText={(v) => {
              setEmail(v);
              clearError('email');
            }}
            onSubmitEditing={() => passwordRef.current?.focus()}
            error={errors.email}
          />
          <Input
            ref={passwordRef}
            label="Password"
            placeholder="At least 8 characters"
            toggleSecure
            textContentType="newPassword"
            autoComplete="password-new"
            returnKeyType="next"
            value={password}
            onChangeText={(v) => {
              setPassword(v);
              clearError('password');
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
            autoComplete="password-new"
            returnKeyType="done"
            value={confirm}
            onChangeText={(v) => {
              setConfirm(v);
              clearError('confirm');
            }}
            onSubmitEditing={handleEmailSignUp}
            error={errors.confirm}
          />

          <Button
            title="Create account"
            size="lg"
            loading={loading}
            onPress={handleEmailSignUp}
            style={styles.submit}
          />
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
          <ThemedText style={styles.footerText}>Already have an account? </ThemedText>
          <Link href="/(auth)/login" push>
            <ThemedText type="link">Sign in</ThemedText>
          </Link>
        </View>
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
});
