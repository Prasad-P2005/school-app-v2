import { router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ParentDetailsForm } from '@/components/onboarding/parent-details-form';
import { Screen } from '@/components/ui/screen';
import { api, ApiError } from '@/lib/api';
import { loadDraft, saveDraft } from '@/lib/onboarding-draft';
import type { ParentDetailsInput, StudentDetailsInput } from '@/lib/types';

export default function ParentDetailsScreen() {
  const [submitting, setSubmitting] = useState(false);
  const draft = loadDraft();

  async function handleSubmit(values: ParentDetailsInput) {
    const current = loadDraft();
    saveDraft({ ...current, parent: values });

    const student = current.student as StudentDetailsInput;
    if (!student?.standardId || !student?.fullName) {
      router.replace('/(onboarding)/student-details');
      return;
    }

    setSubmitting(true);
    try {
      await api.saveOnboarding({ student, parent: values });
      router.replace('/(onboarding)/verify-otp');
    } catch (err) {
      Alert.alert('Could not continue', err instanceof ApiError ? err.message : 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen edgeTop>
      <ThemedText type="display">Parent / guardian</ThemedText>
      <ThemedText style={{ opacity: 0.7, marginBottom: 16 }}>
        We&apos;ll send a verification code to the parent&apos;s email.
      </ThemedText>
      <ParentDetailsForm
        initial={draft.parent}
        submitLabel="Send verification code"
        loading={submitting}
        onSubmit={handleSubmit}
      />
    </Screen>
  );
}
