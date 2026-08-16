import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';

import { Appear } from '@/components/ui/appear';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorView } from '@/components/ui/error-view';
import { Icon } from '@/components/ui/icon';
import { Loading } from '@/components/ui/loading';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';

import { accentFor, Fonts, FontSizes, Radius, Sizes, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api, ApiError } from '@/lib/api';
import type { Standard } from '@/lib/types';

/**
 * Standard picker. Reached right after signup, from the profile, and by the
 * onboarding gate when a verified student has no standard set.
 */
export default function ChooseStandardScreen() {
  const card = useThemeColor({}, 'card');
  const border = useThemeColor({}, 'border');
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const iconColor = useThemeColor({}, 'icon');

  const fetcher = useCallback(async (signal: AbortSignal) => {
    const data = await api.listStandards({ signal });
    return data.items;
  }, []);

  const { data, loading, error, refreshing, refetch } = useApi<Standard[]>(fetcher);
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  async function handleSelect(standard: Standard) {
    setSubmittingId(standard.id);
    try {
      await api.setMyStandard(standard.id);
      router.replace('/(tabs)');
    } catch (err) {
      Alert.alert('Could not save standard', err instanceof ApiError ? err.message : 'Please try again.');
    } finally {
      setSubmittingId(null);
    }
  }

  if (loading) return <Loading label="Loading standards…" />;
  if (error) return <ErrorView message={error} onRetry={() => refetch()} />;

  const standards = data ?? [];

  return (
    <Screen bleed refreshing={refreshing} onRefresh={() => refetch(true)}>
      <ScreenHeader
        title="Choose your standard"
        subtitle="You’ll only see content for the standard you pick. You can change this later."
      />

      <View style={styles.body}>
        {standards.length === 0 ? (
          <EmptyState
            icon="school"
            title="No standards available yet"
            hint="Content is managed by your school's admin. Check back soon."
          />
        ) : (
          standards.map((standard, index) => {
            // Same palette as everything else, keyed on the standard's own id so
            // a class keeps its colour wherever it appears.
            const accent = accentFor(standard.id);
            const submitting = submittingId === standard.id;
            return (
              <Appear key={standard.id} delay={Math.min(index, 10) * 45}>
                <PressableScale
                  onPress={() => handleSelect(standard)}
                  disabled={submitting}
                  scaleTo={0.98}
                  accessibilityRole="button"
                  accessibilityLabel={`Choose ${standard.name}`}
                  accessibilityHint="Sets this as your standard and continues to the app"
                  style={[styles.row, { backgroundColor: card, borderColor: border }]}>
                  <View style={[styles.tile, { backgroundColor: accent.solid }]}>
                    <Text style={[styles.tileNumber, { color: accent.onSolid }]}>
                      {standard.order}
                    </Text>
                  </View>
                  <View style={styles.rowText}>
                    <Text style={[styles.name, { color: text }]}>{standard.name}</Text>
                    <Text style={[styles.hint, { color: muted }]}>Tap to select</Text>
                  </View>
                  {submitting ? (
                    <ActivityIndicator size="small" color={accent.solid} />
                  ) : (
                    <Icon name="chevron-right" size={20} color={iconColor} />
                  )}
                </PressableScale>
              </Appear>
            );
          })
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    gap: Spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: Sizes.fieldBorder,
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
  },
  tile: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileNumber: {
    fontSize: FontSizes.subtitle,
    fontFamily: Fonts.bold,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.semibold,
  },
  hint: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.regular,
  },
});
