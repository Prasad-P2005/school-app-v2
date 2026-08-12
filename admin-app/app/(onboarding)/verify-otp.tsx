import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { OtpInput } from '@/components/ui/otp-input';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Fonts, FontSizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api, ApiError } from '@/lib/api';
import { clearDraft } from '@/lib/onboarding-draft';

const HERO = require('@/assets/images/hero-otp.png');

/** Digits the backend issues. The mockup draws five boxes; the code is six. */
const CODE_LENGTH = 6;

export default function VerifyOtpScreen() {
  const muted = useThemeColor({}, 'muted');
  const link = useThemeColor({}, 'link');

  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  // Send (or re-send) is triggered by the parent-details screen before landing
  // here; on first mount we just show where it went by asking for a fresh send
  // only when the user taps Resend. Populate the masked target on mount.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.sendParentOtp();
        if (!active) return;
        setSentTo(res.sentTo);
        if (__DEV__ && res.devCode) setCode(res.devCode); // dev convenience
      } catch (err) {
        if (!active) return;
        // A cooldown here is expected (parent-details already sent one).
        if (!(err instanceof ApiError) || err.status === 429) return;
        // The backend refuses to send a code to an already-verified parent, so
        // landing here with nothing left to verify would strand the student on
        // a screen whose only action can never succeed. Ask the profile rather
        // than matching the error text, and leave if there is nothing to do.
        const me = await api.getMe().catch(() => null);
        if (!active) return;
        if (me?.parent?.verified) {
          clearDraft();
          router.replace('/(tabs)');
          return;
        }
        setError(err.message);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function handleVerify() {
    if (!new RegExp(`^\\d{${CODE_LENGTH}}$`).test(code)) {
      setError(`Enter the ${CODE_LENGTH}-digit code.`);
      return;
    }
    setError(null);
    setVerifying(true);
    try {
      await api.verifyParentOtp(code);
      clearDraft();
      // The celebration screen owns the hand-off to the dashboard.
      router.replace('/(onboarding)/welcome');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not verify. Try again.');
    } finally {
      setVerifying(false);
    }
  }

  async function handleResend() {
    setError(null);
    setResending(true);
    try {
      const res = await api.sendParentOtp();
      setSentTo(res.sentTo);
      if (__DEV__ && res.devCode) setCode(res.devCode);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not resend the code.');
    } finally {
      setResending(false);
    }
  }

  return (
    <Screen bleed contentContainerStyle={styles.grow}>
      <ScreenHeader
        image={HERO}
        title="OTP Verification"
        subtitle={sentTo ? `We have sent an OTP to ${sentTo}` : 'We have sent an OTP to the parent'}
      />

      <View style={styles.body}>
        <OtpInput
          value={code}
          onChange={(v) => {
            setCode(v);
            if (error) setError(null);
          }}
          length={CODE_LENGTH}
          error={error}
        />

        <View style={styles.resend}>
          <Text style={[styles.helper, { color: muted }]}>Didn&apos;t receive OTP code?</Text>
          <Pressable
            onPress={handleResend}
            disabled={resending}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Resend OTP">
            <Text style={[styles.link, { color: link }]}>
              {resending ? 'Sending…' : 'Resend OTP'}
            </Text>
          </Pressable>
        </View>

        {/* Pushes the CTA to the bottom of the sheet, as drawn. */}
        <View style={styles.spacer} />

        <Button title="Verify code" size="lg" loading={verifying} onPress={handleVerify} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grow: { flexGrow: 1 },
  body: {
    flex: 1,
    paddingHorizontal: Spacing.screen,
    marginTop: Spacing.xxl,
  },
  resend: {
    alignItems: 'center',
    marginTop: Spacing.xl,
    gap: Spacing.xs,
  },
  helper: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
  },
  link: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.semibold,
    textDecorationLine: 'underline',
  },
  spacer: { flex: 1, minHeight: Spacing.xxl },
});
