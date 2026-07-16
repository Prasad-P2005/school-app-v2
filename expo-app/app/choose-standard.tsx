import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorView } from '@/components/ui/error-view';
import { Icon } from '@/components/ui/icon';
import { Loading } from '@/components/ui/loading';
import { Screen } from '@/components/ui/screen';
import { accentFor, Fonts, FontSizes, Radius, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api, ApiError } from '@/lib/api';
import type { Standard } from '@/lib/types';

/**
 * Onboarding step shown right after signup (email or social) when the student
 * has not yet chosen a standard. The choice is persisted via the backend and
 * the rest of the app is then scoped to that standard.
 */
export default function ChooseStandardScreen() {
  const icon = useThemeColor({}, 'icon');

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

  if (standards.length === 0) {
    return (
      <Screen centered>
        <EmptyState
          icon="school"
          title="No standards available yet"
          hint="Content is managed by your school's admin. Check back soon."
        />
      </Screen>
    );
  }

  return (
    <Screen onRefresh={() => refetch(true)} refreshing={refreshing}>
      <View style={styles.header}>
        <ThemedText type="display">Choose your standard</ThemedText>
        <ThemedText style={styles.subtitle}>
          You&apos;ll only see content for the standard you pick. You can change this later.
        </ThemedText>
      </View>

      {standards.map((standard, index) => {
        const accent = accentFor(standard.id);
        const submitting = submittingId === standard.id;
        return (
          <Animated.View
            key={standard.id}
            entering={FadeInDown.delay(Math.min(index, 10) * 45).springify().damping(18)}>
            <Card
              onPress={() => handleSelect(standard)}
              style={styles.card}
              accessibilityLabel={`Choose ${standard.name}`}
              accessibilityHint="Sets this as your standard and continues to the app">
              <View style={styles.row}>
                <View style={[styles.badge, { backgroundColor: accent.soft }]}>
                  <Text style={[styles.badgeText, { color: accent.solid }]}>{standard.order}</Text>
                </View>
                <View style={styles.rowText}>
                  <ThemedText type="defaultSemiBold">{standard.name}</ThemedText>
                  <ThemedText type="small" style={styles.rowHint}>
                    Tap to select
                  </ThemedText>
                </View>
                {submitting ? (
                  <ActivityIndicator size="small" color={accent.solid} />
                ) : (
                  <Icon name="chevron-right" size={20} color={icon} />
                )}
              </View>
            </Card>
          </Animated.View>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: Spacing.md,
    gap: Spacing.xs,
  },
  subtitle: {
    opacity: 0.7,
  },
  card: {
    marginBottom: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  badge: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontFamily: Fonts.bold,
    fontSize: FontSizes.subtitle,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowHint: {
    opacity: 0.6,
  },
});
