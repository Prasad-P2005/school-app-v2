import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ParentDetailsForm } from '@/components/onboarding/parent-details-form';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Spacing } from '@/constants/theme';
import { api, ApiError } from '@/lib/api';
import { loadDraft, saveDraft } from '@/lib/onboarding-draft';
import type { ParentDetailsInput, StudentDetailsInput } from '@/lib/types';

export default function ParentDetailsScreen() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const draft = loadDraft();

  async function handleSubmit(values: ParentDetailsInput) {
    const current = loadDraft();
    saveDraft({ ...current, parent: values });

    const student = current.student as StudentDetailsInput;
    if (!student?.standardId || !student?.fullName) {
      router.replace('/(onboarding)/student-details');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await api.saveOnboarding({ student, parent: values });
      router.replace('/(onboarding)/verify-otp');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not continue. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/(onboarding)/student-details');
  }

  return (
    <Screen bleed contentContainerStyle={styles.grow}>
      <ScreenHeader
        title="Parent Details"
        subtitle="Please fill the details below"
        onBack={handleBack}
        steps={{ count: 2, current: 1 }}
        error={error}
      />
      <View style={styles.form}>
        <ParentDetailsForm
          initial={draft.parent}
          submitLabel="Next"
          loading={submitting}
          onSubmit={handleSubmit}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grow: { flexGrow: 1 },
  form: {
    flex: 1,
    paddingHorizontal: Spacing.screen,
    marginTop: Spacing.xxl,
  },
});
