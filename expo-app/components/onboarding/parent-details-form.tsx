import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Spacing } from '@/constants/theme';
import type { ParentDetailsInput } from '@/lib/types';

interface Props {
  initial?: Partial<ParentDetailsInput>;
  submitLabel: string;
  loading?: boolean;
  onSubmit: (values: ParentDetailsInput) => void;
}

type Errors = { name?: string; relationship?: string; email?: string; mobile?: string };

const RELATIONSHIPS = [
  { label: 'Father', value: 'father' as const },
  { label: 'Mother', value: 'mother' as const },
  { label: 'Guardian', value: 'guardian' as const },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ParentDetailsForm({ initial, submitLabel, loading, onSubmit }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [relationship, setRelationship] = useState<'father' | 'mother' | 'guardian' | null>(
    initial?.relationship ?? null,
  );
  const [email, setEmail] = useState(initial?.email ?? '');
  const [mobile, setMobile] = useState(initial?.mobile ?? '');
  const [errors, setErrors] = useState<Errors>({});

  function submit() {
    const next: Errors = {};
    if (!name.trim()) next.name = 'Parent name is required.';
    if (mobile.trim().length < 7) next.mobile = 'Enter a valid mobile number.';
    if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email.';
    if (!relationship) next.relationship = 'Select a relationship.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    onSubmit({
      name: name.trim(),
      relationship: relationship as 'father' | 'mother' | 'guardian',
      email: email.trim(),
      mobile: mobile.trim(),
      altContact: null,
    });
  }

  return (
    <View style={styles.form}>
      <Input
        label="Parent/Guardian name"
        placeholder="Parent Kumar"
        autoCapitalize="words"
        value={name}
        onChangeText={(v) => {
          setName(v);
          setErrors((e) => ({ ...e, name: undefined }));
        }}
        error={errors.name}
      />

      <Input
        label="Mobile number"
        placeholder="Parent mobile number"
        keyboardType="phone-pad"
        value={mobile}
        onChangeText={(v) => {
          setMobile(v);
          setErrors((e) => ({ ...e, mobile: undefined }));
        }}
        error={errors.mobile}
      />

      {/* Not in the mockup, but the verification code is emailed — the flow has
          no way to reach the parent without it. Drop this field only once OTP
          moves to SMS on the number above. */}
      <Input
        label="Parent email"
        placeholder="parent@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={(v) => {
          setEmail(v);
          setErrors((e) => ({ ...e, email: undefined }));
        }}
        error={errors.email}
      />

      <Select
        label="Relationship"
        placeholder="Select relationship"
        sheetTitle="Relationship"
        options={RELATIONSHIPS}
        value={relationship}
        onChange={(v) => {
          setRelationship(v);
          setErrors((e) => ({ ...e, relationship: undefined }));
        }}
        error={errors.relationship}
      />

      {/* Holds the CTA at the bottom of the sheet, as drawn. */}
      <View style={styles.spacer} />

      <Button title={submitLabel} size="lg" loading={loading} onPress={submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { flex: 1, gap: Spacing.xl },
  spacer: { flex: 1, minHeight: Spacing.xxl },
});
