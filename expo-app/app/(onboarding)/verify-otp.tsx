import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { api, ApiError } from '@/lib/api';
import { clearDraft } from '@/lib/onboarding-draft';

export default function VerifyOtpScreen() {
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
        if (err instanceof ApiError && err.status !== 429) setError(err.message);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function handleVerify() {
    if (!/^\d{6}$/.test(code)) {
      setError('Enter the 6-digit code.');
      return;
    }
    setError(null);
    setVerifying(true);
    try {
      await api.verifyParentOtp(code);
      clearDraft();
      router.replace('/(tabs)');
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
    <Screen edgeTop>
      <ThemedText type="display">Verify account</ThemedText>
      <ThemedText style={styles.subtitle}>
        Enter the 6-digit code we emailed{sentTo ? ` to ${sentTo}` : ' to the parent'}.
      </ThemedText>

      <View style={styles.form}>
        <Input
          label="Verification code"
          placeholder="123456"
          keyboardType="number-pad"
          maxLength={6}
          value={code}
          onChangeText={(v) => {
            setCode(v.replace(/\D/g, ''));
            if (error) setError(null);
          }}
          error={error}
        />
        <Button title="Verify" size="lg" loading={verifying} onPress={handleVerify} />
        <Button title="Resend code" variant="ghost" loading={resending} onPress={handleResend} />
      </View>

      <ThemedText type="small" style={styles.note}>
        Verification is by email for now — we&apos;re switching to your mobile number soon.
      </ThemedText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  subtitle: { opacity: 0.7, marginBottom: Spacing.lg },
  form: { gap: Spacing.md },
  note: { opacity: 0.6, marginTop: Spacing.xl, textAlign: 'center' },
});
