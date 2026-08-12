import { Link } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View, type TextInput } from 'react-native';

import { Button } from '@/components/ui/button';
import { GoogleLogo } from '@/components/ui/google-logo';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Fonts, FontSizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { authClient } from '@/lib/auth';
import { clearPendingOAuthSignup, setPendingOAuthSignup } from '@/lib/pending-oauth-signup';
import { clearPendingPassword, setPendingPassword } from '@/lib/pending-password';

const HERO = require('@/assets/images/hero-onboarding.png');

type FieldErrors = { name?: string; email?: string; password?: string; confirm?: string };

export default function SignupScreen() {
  const muted = useThemeColor({}, 'muted');
  const link = useThemeColor({}, 'link');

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
    clearPendingPassword();
    clearPendingOAuthSignup();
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
    setPendingOAuthSignup();

    const hasPasswordInput = password.length > 0 || confirm.length > 0;
    if (hasPasswordInput) {
      if (!validatePasswordFields()) return;
      setPendingPassword(password);
    } else {
      clearPendingPassword();
    }

    setSocialLoading(provider);
    try {
      // Backend Google uses disableImplicitSignUp — requestSignUp is required to
      // create a new student account via OAuth. Login must not pass this flag.
      const { error } = await authClient.signIn.social({
        provider,
        callbackURL: '/',
        requestSignUp: true,
      });
      if (error) {
        clearPendingPassword();
        clearPendingOAuthSignup();
        setFormError(
          error.message ??
            'Make sure the provider is configured on the backend (GOOGLE_CLIENT_ID / GITHUB_CLIENT_ID).',
        );
      }
    } catch {
      clearPendingPassword();
      clearPendingOAuthSignup();
      setFormError('Unable to reach the auth server. Check your network and API URL.');
    } finally {
      setSocialLoading(null);
    }
  }

  function validatePasswordFields(): boolean {
    const next: FieldErrors = {};
    if (!password) next.password = 'Password is required.';
    else if (password.length < 8) next.password = 'Password must be at least 8 characters.';
    if (password !== confirm) next.confirm = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  return (
    <Screen bleed>
      <ScreenHeader
        image={HERO}
        title="Sign Up"
        subtitle="Let’s start your learning journey"
        error={formError}
      />

      <View style={styles.body}>
        <View style={styles.form}>
          <Input
            label="Full name"
            placeholder="Rohan Kumar"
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
            label="Password (optional for Google)"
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
        </View>

        <Button
          title="Sign Up"
          size="lg"
          loading={loading}
          onPress={handleEmailSignUp}
          style={styles.submit}
        />

        <Text style={[styles.helper, styles.spaced, { color: muted }]}>Or continue with</Text>

        <Button
          title="Continue with Google"
          variant="social"
          size="lg"
          leading={<GoogleLogo size={20} />}
          loading={socialLoading === 'google'}
          disabled={socialLoading !== null}
          onPress={() => handleSocial('google')}
        />

        <View style={styles.footer}>
          <Text style={[styles.helper, { color: muted }]}>Already have an account? </Text>
          {/* `dismissTo` pops back to the login screen this was pushed from
              instead of stacking a second copy of it. */}
          <Link href="/(auth)/login" dismissTo>
            <Text style={[styles.link, { color: link }]}>Log In</Text>
          </Link>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: Spacing.screen,
    marginTop: Spacing.xxl,
  },
  form: { gap: Spacing.xl },
  submit: { marginTop: Spacing.xxl },
  helper: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
    textAlign: 'center',
  },
  spaced: { marginTop: Spacing.xl, marginBottom: Spacing.lg },
  link: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.semibold,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'baseline',
    marginTop: Spacing.xl,
  },
});
