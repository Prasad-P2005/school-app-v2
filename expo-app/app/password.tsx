import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, type TextInput, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Spacing } from '@/constants/theme';
import { api } from '@/lib/api';
import { clearPendingOAuthSignup, getPendingOAuthSignup } from '@/lib/pending-oauth-signup';
import { clearPendingPassword, getPendingPassword } from '@/lib/pending-password';

type FieldErrors = { current?: string; password?: string; confirm?: string };

export default function PasswordScreen() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const [hasPassword, setHasPassword] = useState<boolean | null>(null);
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState(() => getPendingPassword() ?? '');
  const [confirm, setConfirm] = useState(() => getPendingPassword() ?? '');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resolving, setResolving] = useState(true);

  const currentRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);

  useEffect(() => {
    let active = true;

    async function resolve() {
      try {
        const status = await api.getPasswordStatus();

        // A Google login/signup can land here before we know whether a password
        // exists. Existing accounts already have a credential password and should
        // continue to the app; only new OAuth accounts need the setup form.
        if (active && getPendingOAuthSignup() && status.hasPassword) {
          clearPendingOAuthSignup();
          clearPendingPassword();
          router.replace('/(tabs)');
          return;
        }

        if (active) setHasPassword(status.hasPassword);
      } catch {
        if (active) setFormError('Could not load your password settings.');
      } finally {
        if (active) setResolving(false);
      }
    }

    void resolve();
    return () => {
      active = false;
    };
  }, []);

  function isSetMode(): boolean {
    if (mode === 'set') return true;
    if (mode === 'change') return false;
    return getPendingOAuthSignup() || hasPassword === false;
  }

  function validate(): boolean {
    const next: FieldErrors = {};
    if (!isSetMode() && !current) next.current = 'Current password is required.';
    if (!password) next.password = 'Password is required.';
    else if (password.length < 8) next.password = 'Password must be at least 8 characters.';
    if (password !== confirm) next.confirm = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit() {
    if (loading || resolving) return;
    setFormError(null);
    if (!validate()) return;
    setLoading(true);

    const cameFromGoogleSignup =
      mode === 'set' && (getPendingOAuthSignup() || Boolean(getPendingPassword()));

    try {
      if (isSetMode()) {
        await api.setPassword(password);
      } else {
        await api.changePassword(current, password);
      }

      clearPendingPassword();
      clearPendingOAuthSignup();
      if (cameFromGoogleSignup) {
        router.replace('/(tabs)');
      } else {
        router.back();
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Could not update password.');
    } finally {
      setLoading(false);
    }
  }

  if (resolving) {
    return (
      <Screen>
        <ScreenHeader title="Password" subtitle="Loading your password settings…" />
      </Screen>
    );
  }

  return (
    <Screen bleed>
      <ScreenHeader
        title={isSetMode() ? 'Set up a password' : 'Change password'}
        subtitle={
          isSetMode()
            ? getPendingOAuthSignup()
              ? 'Your Google account is ready. Add a password so you can also sign in with your email.'
              : 'Add a password so you can also sign in with your email.'
            : 'Choose a new password for your account.'
        }
        error={formError}
      />

      <View style={styles.form}>
        {!isSetMode() ? (
          <Input
            ref={currentRef}
            label="Current password"
            placeholder="Your current password"
            toggleSecure
            textContentType="password"
            autoComplete="current-password"
            returnKeyType="next"
            editable={!loading}
            value={current}
            onChangeText={(v) => {
              setCurrent(v);
              if (errors.current) setErrors((e) => ({ ...e, current: undefined }));
              if (formError) setFormError(null);
            }}
            onSubmitEditing={() => passwordRef.current?.focus()}
            error={errors.current}
          />
        ) : null}
        <Input
          ref={passwordRef}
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
          onSubmitEditing={handleSubmit}
          error={errors.confirm}
        />
        <Button
          title={isSetMode() ? 'Set password' : 'Update password'}
          size="lg"
          loading={loading}
          onPress={handleSubmit}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.xl,
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.xxl,
  },
});
