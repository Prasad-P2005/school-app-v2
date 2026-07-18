import { router } from 'expo-router';
import { useCallback } from 'react';

import { ThemedText } from '@/components/themed-text';
import { StudentDetailsForm } from '@/components/onboarding/student-details-form';
import { ErrorView } from '@/components/ui/error-view';
import { Loading } from '@/components/ui/loading';
import { Screen } from '@/components/ui/screen';
import { useApi } from '@/hooks/use-api';
import { api } from '@/lib/api';
import { loadDraft, saveDraft } from '@/lib/onboarding-draft';
import type { Standard, StudentDetailsInput } from '@/lib/types';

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
    <Screen edgeTop>
      <ThemedText type="display">Tell us about the student</ThemedText>
      <ThemedText style={{ opacity: 0.7, marginBottom: 16 }}>
        Pick a standard — you&apos;ll only see content for the standard you choose.
      </ThemedText>
      <StudentDetailsForm
        standards={data ?? []}
        initial={draft.student}
        submitLabel="Continue"
        onSubmit={handleSubmit}
      />
    </Screen>
  );
}
