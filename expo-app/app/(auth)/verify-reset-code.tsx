import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { FontSizes, Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { authClient } from '@/lib/auth';
import { setResetSession } from '@/lib/reset-session';

const RESEND_COOLDOWN_SECONDS = 60;

export default function VerifyResetCodeScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const danger = useThemeColor({}, 'danger');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  // Wall-clock deadline, not a tick count. JS timers are suspended while the app
  // is backgrounded — and this flow *requires* backgrounding it to go read the
  // email — so a counter would resume where it paused and still say "Resend code
  // in 54s" after two minutes in a mail client. `cooldown` is only the rendered
  // projection of `resendAt`; `resendAt` is the truth.
  const [resendAt, setResendAt] = useState(() => Date.now() + RESEND_COOLDOWN_SECONDS * 1000);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);

  useEffect(() => {
    function sync() {
      setCooldown(Math.max(0, Math.ceil((resendAt - Date.now()) / 1000)));
    }
    sync();
    if (resendAt <= Date.now()) return;
    const timer = setInterval(sync, 1000);
    // The ticks we miss are exactly the ones that matter, so recompute from the
    // deadline the moment we're foregrounded rather than trusting the interval.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') sync();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [resendAt]);

  async function handleVerify() {
    if (!/^\d{6}$/.test(code)) {
      setError('Enter the 6-digit code.');
      return;
    }
    setError(null);
    setFormError(null);
    setVerifying(true);
    try {
      const { error: apiError } = await authClient.emailOtp.checkVerificationOtp({
        email,
        type: 'forget-password',
        otp: code,
      });
      if (apiError) {
        // Transport failures first: a rate-limit or a server fault says nothing
        // about the digits the user typed, and reporting them as a bad code
        // sends the user to spend the server's 5 attempts on a code that works.
        // Same wording as `handleResend` below — same conditions, same remedy.
        if (apiError.status === 429) {
          setFormError('Too many attempts. Please try again later.');
          return;
        }
        if (apiError.status >= 500) {
          setFormError('Something went wrong. Please try again.');
          return;
        }
        // One message for every remaining failure, by design and now by necessity.
        // This endpoint distinguished "no such account" from "wrong code", which
        // leaked whether an email was registered, so the server (see app.ts) now
        // rewrites both USER_NOT_FOUND and TOO_MANY_ATTEMPTS to a uniform INVALID_OTP.
        //
        // That means we can no longer tell "wrong code" from "locked out after too
        // many tries" — so the copy has to serve both, and points at Resend, which
        // is the correct remedy in either case. Do not branch on `apiError.code`
        // here: the distinction no longer reaches us.
        setError('That code is incorrect or has expired. Request a new one.');
        return;
      }
      // Hand the verified code over in memory, never as a route param: this app
      // ships to web (`web.output: "static"`), where params are written into the
      // address bar and left in browser history — a live single-use reset
      // credential sitting in the URL of a shared or synced browser.
      setResetSession({ email, code });
      router.push('/(auth)/new-password');
    } catch {
      setFormError('Unable to reach the auth server. Check your network and API URL.');
    } finally {
      setVerifying(false);
    }
  }

  async function handleResend() {
    setError(null);
    setFormError(null);
    setResending(true);
    try {
      const { error: apiError } = await authClient.emailOtp.requestPasswordReset({ email });
      // Same enumeration-safety rule as forgot-password: a 4xx other than 429 must
      // still read as success, but a 5xx reveals nothing about the account and
      // must not be silently swallowed as a working resend.
      if (apiError?.status === 429) {
        setFormError('Too many attempts. Please try again later.');
        return;
      }
      if (apiError && apiError.status >= 500) {
        setFormError('Something went wrong. Please try again.');
        return;
      }
      setCode('');
      setResendAt(Date.now() + RESEND_COOLDOWN_SECONDS * 1000);
      // Set the projection too: the effect only re-syncs after paint, and
      // without this the button flashes as enabled for a frame.
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch {
      setFormError('Unable to reach the auth server. Check your network and API URL.');
    } finally {
      setResending(false);
    }
  }

  return (
    <Screen>
      <ThemedText type="display">Enter code</ThemedText>
      <ThemedText style={styles.subtitle}>
        We sent a 6-digit code to {email}. It won&apos;t stay valid for long, so use it soon.
      </ThemedText>

      <View style={styles.form}>
        {formError ? (
          <View style={[styles.errorBanner, { backgroundColor: danger + '18', borderColor: danger + '40' }]}>
            <Icon name="x-circle" size={18} color={danger} />
            <ThemedText style={[styles.errorBannerText, { color: danger }]}>{formError}</ThemedText>
          </View>
        ) : null}
        <Input
          label="Verification code"
          placeholder="123456"
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          maxLength={6}
          value={code}
          onChangeText={(v) => {
            setCode(v.replace(/\D/g, ''));
            if (error) setError(null);
            if (formError) setFormError(null);
          }}
          error={error}
        />
        <Button title="Continue" size="lg" loading={verifying} onPress={handleVerify} />
        <Button
          title={cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
          variant="ghost"
          loading={resending}
          disabled={cooldown > 0}
          onPress={handleResend}
        />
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
