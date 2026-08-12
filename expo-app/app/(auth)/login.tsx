import { Link, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View, type TextInput } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { GoogleLogo } from '@/components/ui/google-logo';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Fonts, FontSizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { authClient } from '@/lib/auth';
import { API_BASE_URL } from '@/lib/config';
import { clearPendingOAuthSignup } from '@/lib/pending-oauth-signup';
import { clearPendingPassword } from '@/lib/pending-password';

const HERO = require('@/assets/images/hero-onboarding.png');

export default function LoginScreen() {
  const muted = useThemeColor({}, 'muted');
  const link = useThemeColor({}, 'link');
  const success = useThemeColor({}, 'success');

  const { reset } = useLocalSearchParams<{ reset?: string }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);
  // Derived, never snapshotted into state: new-password returns here with
  // `dismissTo`, which dispatches POP_TO and reuses this route object (same
  // key), so the screen does not remount and a `useState` initializer would
  // stay frozen at whatever the params were on first mount — false for every
  // real reset, true only for a cold deep-link. Reading the live param means
  // the banner appears on the pop and goes away with the param.
  const showResetBanner = reset === '1';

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
    clearPendingPassword();
    clearPendingOAuthSignup();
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
    clearPendingPassword();
    clearPendingOAuthSignup();
    setSocialLoading(provider);
    try {
      // No requestSignUp: backend disableImplicitSignUp blocks OAuth registration
      // from the login screen. New Google users must use Sign Up.
      const { error } = await authClient.signIn.social({ provider, callbackURL: '/' });
      if (error) {
        const message = error.message ?? '';
        const normalized = message.toLowerCase();
        if (
          normalized.includes('signup disabled') ||
          normalized.includes('sign up disabled') ||
          normalized.includes('sign-up disabled')
        ) {
          setFormError('No account found for this Google email. Sign up first.');
        } else {
          setFormError(
            message ||
              'Make sure the provider is configured on the backend (GOOGLE_CLIENT_ID / GITHUB_CLIENT_ID).',
          );
        }
      }
    } catch {
      setFormError('Unable to reach the auth server. Check your network and API URL.');
    } finally {
      setSocialLoading(null);
    }
  }

  return (
    <Screen bleed>
      <ScreenHeader
        image={HERO}
        title="Log In"
        subtitle="Welcome back — continue where you left off"
        error={formError}
      />

      <View style={styles.body}>
        {showResetBanner && !formError ? (
          <Text style={[styles.notice, { color: success }]}>
            Password updated — sign in with your new password.
          </Text>
        ) : null}

        <View style={styles.form}>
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
        </View>

        <Link href="/(auth)/forgot-password" push style={styles.forgot}>
          <Text style={[styles.link, { color: link }]}>Forgot password?</Text>
        </Link>

        <Button
          title="Log In"
          size="lg"
          loading={loading}
          onPress={handleEmailSignIn}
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
          <Text style={[styles.helper, { color: muted }]}>Don&apos;t have an account? </Text>
          <Link href="/(auth)/signup" push>
            <Text style={[styles.link, { color: link }]}>Sign Up</Text>
          </Link>
        </View>

        {__DEV__ ? (
          <ThemedText type="caption" style={styles.hint} numberOfLines={1}>
            API: {API_BASE_URL}
          </ThemedText>
        ) : null}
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
  notice: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.regular,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  forgot: {
    alignSelf: 'flex-end',
    marginTop: Spacing.md,
  },
  submit: { marginTop: Spacing.xl },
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
  hint: {
    textAlign: 'center',
    opacity: 0.5,
    marginTop: Spacing.lg,
  },
});
