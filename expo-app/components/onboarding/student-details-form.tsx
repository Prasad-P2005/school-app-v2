import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { DateField } from '@/components/ui/date-field';
import { Input } from '@/components/ui/input';
import { Segmented } from '@/components/ui/segmented';
import { Select } from '@/components/ui/select';
import { Spacing } from '@/constants/theme';
import type { Standard, StudentDetailsInput } from '@/lib/types';

interface Props {
  standards: Standard[];
  initial?: Partial<StudentDetailsInput>;
  submitLabel: string;
  loading?: boolean;
  onSubmit: (values: StudentDetailsInput) => void;
}

type Errors = { standardId?: string; fullName?: string };

/**
 * Mockup wording. The values stay `male`/`female`/`other` so the API contract
 * is untouched — only the labels speak the product's voice.
 */
const GENDERS = [
  { label: 'Boy', value: 'male' as const },
  { label: 'Girl', value: 'female' as const },
  { label: 'Other', value: 'other' as const },
];

export function StudentDetailsForm({ standards, initial, submitLabel, loading, onSubmit }: Props) {
  const [standardId, setStandardId] = useState<string | null>(initial?.standardId ?? null);
  const [fullName, setFullName] = useState(initial?.fullName ?? '');
  const [dob, setDob] = useState(initial?.dob ?? '');
  const [gender, setGender] = useState<'male' | 'female' | 'other' | null>(initial?.gender ?? null);
  const [schoolName, setSchoolName] = useState(initial?.schoolName ?? '');
  const [section, setSection] = useState(initial?.section ?? '');
  const [rollNumber, setRollNumber] = useState(initial?.rollNumber ?? '');
  const [errors, setErrors] = useState<Errors>({});

  function submit() {
    const next: Errors = {};
    if (!fullName.trim()) next.fullName = 'Full name is required.';
    if (!standardId) next.standardId = 'Please choose a standard.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    onSubmit({
      standardId: standardId as string,
      fullName: fullName.trim(),
      dob: dob.trim() || null,
      gender,
      schoolName: schoolName.trim() || null,
      section: section.trim() || null,
      rollNumber: rollNumber.trim() || null,
    });
  }

  return (
    <View style={styles.form}>
      <Input
        label="Full name"
        placeholder="Rohan Kumar"
        autoCapitalize="words"
        value={fullName}
        onChangeText={(v) => {
          setFullName(v);
          setErrors((e) => ({ ...e, fullName: undefined }));
        }}
        error={errors.fullName}
      />

      <View style={styles.row}>
        <View style={styles.cell}>
          <Segmented label="Select Gender" options={GENDERS} value={gender} onChange={setGender} />
        </View>
        <View style={styles.cell}>
          <DateField label="Date of birth" placeholder="Date of birth" value={dob} onChange={setDob} />
        </View>
      </View>

      <Select
        label="Select standard"
        placeholder="1st standard"
        sheetTitle="Select standard"
        options={standards.map((s) => ({ label: s.name, value: s.id }))}
        value={standardId}
        onChange={(v) => {
          setStandardId(v);
          setErrors((e) => ({ ...e, standardId: undefined }));
        }}
        error={errors.standardId}
      />

      <Input label="School name" placeholder="Vidya mandir" value={schoolName} onChangeText={setSchoolName} />

      <View style={styles.row}>
        <View style={styles.cell}>
          <Input label="Section" placeholder="Section" value={section} onChangeText={setSection} />
        </View>
        <View style={styles.cell}>
          <Input
            label="Roll number"
            placeholder="Roll number"
            keyboardType="number-pad"
            value={rollNumber}
            onChangeText={setRollNumber}
          />
        </View>
      </View>

      <Button title={submitLabel} size="lg" loading={loading} onPress={submit} style={styles.submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.xl },
  row: { flexDirection: 'row', gap: Spacing.md },
  cell: { flex: 1 },
  submit: { marginTop: Spacing.md },
});
