import { router } from "expo-router";
import { useRef, useState } from "react";
import { StyleSheet, View, type TextInput } from "react-native";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { Spacing } from "@/constants/theme";
import { api } from "@/lib/api";

type FieldErrors = { current?: string; password?: string; confirm?: string };

export default function PasswordScreen() {
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const currentRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);

  function validate(): boolean {
    const next: FieldErrors = {};
    if (!current) next.current = "Current password is required.";
    if (!password) next.password = "Password is required.";
    else if (password.length < 8) next.password = "Password must be at least 8 characters.";
    if (password !== confirm) next.confirm = "Passwords do not match.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit() {
    if (loading) return;
    setFormError(null);
    if (!validate()) return;
    setLoading(true);

    try {
      await api.changePassword(current, password);
      router.back();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not update password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen bleed>
      <ScreenHeader
        title="Change password"
        subtitle="Choose a new password for your administrator account."
        error={formError}
      />

      <View style={styles.form}>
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
        <Button title="Update password" size="lg" loading={loading} onPress={handleSubmit} />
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
