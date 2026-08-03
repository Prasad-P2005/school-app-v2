import { router } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';

import { StudentDetailsForm } from '@/components/onboarding/student-details-form';
import { ErrorView } from '@/components/ui/error-view';
import { Loading } from '@/components/ui/loading';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { api } from '@/lib/api';
import { loadDraft, saveDraft } from '@/lib/onboarding-draft';
import type { Standard, StudentDetailsInput } from '@/lib/types';

const HERO = require('@/assets/images/hero-onboarding.png');

export default function StudentDetailsScreen() {
  const fetcher = useCallback(async (signal: AbortSignal) => {
    const data = await api.listStandards({ signal });
    return data.items;
  }, []);
  const { data, loading, error, refetch } = useApi<Standard[]>(fetcher);

  function handleSubmit(values: StudentDetailsInput) {
    const draft = loadDraft();
    saveDraft({ ...draft, student: values });
    router.push('/(onboarding)/parent-details');
  }

  if (loading) return <Loading label="Loading standards…" />;
  if (error) return <ErrorView message={error} onRetry={() => refetch()} />;

  const draft = loadDraft();

  return (
    <Screen bleed>
      <ScreenHeader
        image={HERO}
        title="Create Account"
        subtitle="Let’s start your learning journey"
        steps={{ count: 2, current: 0 }}
      />
      <View style={styles.form}>
        <StudentDetailsForm
          standards={data ?? []}
          initial={draft.student}
          submitLabel="Next"
          onSubmit={handleSubmit}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: {
    paddingHorizontal: Spacing.screen,
    marginTop: Spacing.xxl,
  },
});
