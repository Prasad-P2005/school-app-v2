import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { ChipSelect } from '@/components/ui/chip-select';
import { Input } from '@/components/ui/input';
import { Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { Standard, StudentDetailsInput } from '@/lib/types';

interface Props {
  standards: Standard[];
  initial?: Partial<StudentDetailsInput>;
  submitLabel: string;
  loading?: boolean;
  onSubmit: (values: StudentDetailsInput) => void;
}

type Errors = { standardId?: string; fullName?: string };

const GENDERS = [
  { label: 'Male', value: 'male' as const },
  { label: 'Female', value: 'female' as const },
  { label: 'Other', value: 'other' as const },
];

/** Format a Date as a local 'YYYY-MM-DD' string (no timezone shift). */
function toYMD(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Parse a 'YYYY-MM-DD' string to a local Date, or null if empty/invalid. */
function parseYMD(value?: string | null): Date | null {
  if (!value) return null;
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export function StudentDetailsForm({ standards, initial, submitLabel, loading, onSubmit }: Props) {
  const [standardId, setStandardId] = useState<string | null>(initial?.standardId ?? null);
  const [fullName, setFullName] = useState(initial?.fullName ?? '');
  const [dob, setDob] = useState(initial?.dob ?? '');
  const [gender, setGender] = useState<'male' | 'female' | 'other' | null>(initial?.gender ?? null);
  const [schoolName, setSchoolName] = useState(initial?.schoolName ?? '');
  const [section, setSection] = useState(initial?.section ?? '');
  const [rollNumber, setRollNumber] = useState(initial?.rollNumber ?? '');
  const [errors, setErrors] = useState<Errors>({});
  const [showPicker, setShowPicker] = useState(false);
  const surface = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const iconColor = useThemeColor({}, 'icon');

  function onChangeDob(event: DateTimePickerEvent, date?: Date) {
    // On Android the picker is a modal dialog that dismisses itself; on iOS the
    // inline spinner stays open until the user taps Done.
    if (Platform.OS === 'android') {
      setShowPicker(false);
      if (event.type === 'set' && date) setDob(toYMD(date));
    } else if (date) {
      setDob(toYMD(date));
    }
  }

  function submit() {
    const next: Errors = {};
    if (!standardId) next.standardId = 'Please choose a standard.';
    if (!fullName.trim()) next.fullName = 'Full name is required.';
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
      <View style={styles.field}>
        <ThemedText type="small" style={styles.label}>Standard</ThemedText>
        <ChipSelect
          options={standards.map((s) => ({ label: s.name, value: s.id }))}
          value={standardId}
          onChange={(v) => {
            setStandardId(v);
            setErrors((e) => ({ ...e, standardId: undefined }));
          }}
        />
        {errors.standardId ? <ThemedText type="small" style={styles.error}>{errors.standardId}</ThemedText> : null}
      </View>

      <Input
        label="Full name"
        placeholder="Jane Doe"
        autoCapitalize="words"
        value={fullName}
        onChangeText={(v) => {
          setFullName(v);
          setErrors((e) => ({ ...e, fullName: undefined }));
        }}
        error={errors.fullName}
      />
      <View style={styles.field}>
        <ThemedText type="small" style={styles.label}>Date of birth</ThemedText>
        <Pressable
          onPress={() => setShowPicker(true)}
          style={[styles.dobField, { backgroundColor: surface }]}
          accessibilityRole="button"
          accessibilityLabel="Select date of birth">
          <ThemedText style={{ color: dob ? textColor : iconColor }}>{dob || 'Select date'}</ThemedText>
        </Pressable>
        {showPicker ? (
          <View style={Platform.OS === 'ios' ? styles.iosPicker : undefined}>
            <DateTimePicker
              value={parseYMD(dob) ?? new Date(2010, 0, 1)}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              maximumDate={new Date()}
              onChange={onChangeDob}
            />
            {Platform.OS === 'ios' ? (
              <Button title="Done" variant="secondary" onPress={() => setShowPicker(false)} />
            ) : null}
          </View>
        ) : null}
      </View>

      <View style={styles.field}>
        <ThemedText type="small" style={styles.label}>Gender</ThemedText>
        <ChipSelect options={GENDERS} value={gender} onChange={setGender} />
      </View>

      <Input label="School name" placeholder="Optional" value={schoolName} onChangeText={setSchoolName} />
      <Input label="Section" placeholder="Optional" value={section} onChangeText={setSection} />
      <Input label="Roll number" placeholder="Optional" value={rollNumber} onChangeText={setRollNumber} />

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
  dobField: {
    height: 54,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.lg,
    justifyContent: 'center',
  },
  iosPicker: { gap: Spacing.sm },
});
