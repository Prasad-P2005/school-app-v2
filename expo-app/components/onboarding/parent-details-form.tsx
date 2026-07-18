import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { ChipSelect } from '@/components/ui/chip-select';
import { Input } from '@/components/ui/input';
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
  const [altContact, setAltContact] = useState(initial?.altContact ?? '');
  const [errors, setErrors] = useState<Errors>({});

  function submit() {
    const next: Errors = {};
    if (!name.trim()) next.name = 'Parent name is required.';
    if (!relationship) next.relationship = 'Select a relationship.';
    if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email.';
    if (mobile.trim().length < 7) next.mobile = 'Enter a valid mobile number.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    onSubmit({
      name: name.trim(),
      relationship: relationship as 'father' | 'mother' | 'guardian',
      email: email.trim(),
      mobile: mobile.trim(),
      altContact: altContact.trim() || null,
    });
  }

  return (
    <View style={styles.form}>
      <Input
        label="Parent / guardian name"
        placeholder="Full name"
        autoCapitalize="words"
        value={name}
        onChangeText={(v) => {
          setName(v);
          setErrors((e) => ({ ...e, name: undefined }));
        }}
        error={errors.name}
      />

      <View style={styles.field}>
        <ThemedText type="small" style={styles.label}>Relationship</ThemedText>
        <ChipSelect
          options={RELATIONSHIPS}
          value={relationship}
          onChange={(v) => {
            setRelationship(v);
            setErrors((e) => ({ ...e, relationship: undefined }));
          }}
        />
        {errors.relationship ? <ThemedText type="small" style={styles.error}>{errors.relationship}</ThemedText> : null}
      </View>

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
      <Input
        label="Parent mobile number"
        placeholder="10-digit number"
        keyboardType="phone-pad"
        value={mobile}
        onChangeText={(v) => {
          setMobile(v);
          setErrors((e) => ({ ...e, mobile: undefined }));
        }}
        error={errors.mobile}
      />
      <Input
        label="Alternate contact"
        placeholder="Optional"
        keyboardType="phone-pad"
        value={altContact}
        onChangeText={setAltContact}
      />

      <Button title={submitLabel} size="lg" loading={loading} onPress={submit} style={styles.submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.md },
  field: { gap: Spacing.xs },
  label: { opacity: 0.8, marginLeft: Spacing.xs },
  error: { color: '#dc2626', marginLeft: Spacing.xs },
  submit: { marginTop: Spacing.sm },
});
