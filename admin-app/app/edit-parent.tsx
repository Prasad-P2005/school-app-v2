import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { ParentDetailsForm } from '@/components/onboarding/parent-details-form';
import { ErrorView } from '@/components/ui/error-view';
import { Loading } from '@/components/ui/loading';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { api, ApiError } from '@/lib/api';
import type { ParentDetailsInput, StudentProfile } from '@/lib/types';

export default function EditParentScreen() {
  const fetcher = useCallback((signal: AbortSignal) => api.getMe({ signal }), []);
  const { data: me, loading, error, refetch } = useApi<StudentProfile>(fetcher);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(values: ParentDetailsInput) {
    setSaving(true);
    try {
      await api.updateParentDetails(values);
      router.back();
    } catch (err) {
      Alert.alert('Could not save', err instanceof ApiError ? err.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading label="Loading…" />;
  if (error || !me) return <ErrorView message={error ?? 'Unavailable.'} onRetry={() => refetch()} />;

  return (
    <Screen bleed contentContainerStyle={styles.grow}>
      <ScreenHeader
        title="Parent details"
        subtitle="Who we contact about this account"
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/profile'))}
      />
      <View style={styles.body}>
        <ParentDetailsForm
          initial={me.parent ?? undefined}
          submitLabel="Save changes"
          loading={saving}
          onSubmit={handleSubmit}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grow: { flexGrow: 1 },
  body: {
    flex: 1,
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.xxl,
  },
});
