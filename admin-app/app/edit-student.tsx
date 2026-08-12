import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { StudentDetailsForm } from '@/components/onboarding/student-details-form';
import { ErrorView } from '@/components/ui/error-view';
import { Loading } from '@/components/ui/loading';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { api, ApiError } from '@/lib/api';
import type { Standard, StudentDetailsInput, StudentProfile } from '@/lib/types';

export default function EditStudentScreen() {
  const fetcher = useCallback(async (signal: AbortSignal) => {
    const [me, standards] = await Promise.all([api.getMe({ signal }), api.listStandards({ signal })]);
    return { me, standards: standards.items };
  }, []);
  const { data, loading, error, refetch } = useApi<{ me: StudentProfile; standards: Standard[] }>(fetcher);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(values: StudentDetailsInput) {
    setSaving(true);
    try {
      await api.updateStudentDetails(values);
      router.back();
    } catch (err) {
      Alert.alert('Could not save', err instanceof ApiError ? err.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading label="Loading…" />;
  if (error || !data) return <ErrorView message={error ?? 'Unavailable.'} onRetry={() => refetch()} />;

  const { me } = data;
  return (
    <Screen bleed>
      <ScreenHeader
        title="Student details"
        subtitle="Keep your profile up to date"
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/profile'))}
      />
      <View style={styles.body}>
      <StudentDetailsForm
        standards={data.standards}
        initial={{
          standardId: me.standardId ?? undefined,
          fullName: me.fullName ?? me.name,
          dob: me.dob,
          gender: me.gender,
          schoolName: me.schoolName,
          section: me.section,
          rollNumber: me.rollNumber,
        }}
        submitLabel="Save changes"
        loading={saving}
        onSubmit={handleSubmit}
      />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.xxl,
  },
});
