import { useCallback } from 'react';
import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Appear } from '@/components/ui/appear';
import { Card } from '@/components/ui/card';
import { CoverageMeters } from '@/components/ui/charts/coverage-meters';
import { ScoreTrendChart } from '@/components/ui/charts/score-trend-chart';
import { StreakHeatmap } from '@/components/ui/charts/streak-heatmap';
import { SubjectAccuracyChart } from '@/components/ui/charts/subject-accuracy-chart';
import { ErrorView } from '@/components/ui/error-view';
import { Loading } from '@/components/ui/loading';
import { Screen } from '@/components/ui/screen';
import { SectionHeader } from '@/components/ui/section-header';
import { Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { api } from '@/lib/api';
import type { Analytics } from '@/lib/types';

/** Clearance for the floating tab bar so the last card isn't trapped under it. */
const TAB_BAR_SPACE = 96;

/**
 * Progress & analytics tab: four focused charts (score trend, subject accuracy,
 * study streak, syllabus coverage) each built from `Analytics`. Every section
 * degrades to its own quiet empty state — a brand-new student has no scores, no
 * activity and 0% coverage, and that's a normal render, not an error.
 *
 * Lives in `(tabs)` so it sits in the bottom bar beside Learn and Profile. The
 * tab navigator sets `headerShown: false`, hence `edgeTop` and the in-body title.
 */
export default function AnalyticsScreen() {
  const fetcher = useCallback((signal: AbortSignal) => api.getAnalytics({ signal }), []);
  const { data, loading, error, refreshing, refetch } = useApi<Analytics>(fetcher);

  if (loading) return <Loading label="Loading analytics…" />;
  if (error) return <ErrorView message={error} onRetry={() => refetch()} />;

  const scores = data?.scores ?? [];
  const subjectAccuracy = data?.subjectAccuracy ?? [];
  const activity = data?.activity ?? [];
  const streak = data?.streak ?? { current: 0, longest: 0 };
  const coverage = data?.coverage ?? [];

  return (
    <Screen
      edgeTop
      onRefresh={() => refetch(true)}
      refreshing={refreshing}
      contentContainerStyle={styles.content}>
      <Appear>
        <ThemedText type="display">Analytics</ThemedText>
        <ThemedText type="small" style={styles.subtitle}>
          How your learning is going
        </ThemedText>
      </Appear>

      <Appear delay={40}>
        <Card style={styles.card}>
          <SectionHeader title="Test scores" />
          <ScoreTrendChart scores={scores} />
        </Card>
      </Appear>

      <Appear delay={100}>
        <Card style={styles.card}>
          <SectionHeader title="Subject accuracy" />
          <SubjectAccuracyChart data={subjectAccuracy} />
        </Card>
      </Appear>

      <Appear delay={160}>
        <Card style={styles.card}>
          <SectionHeader title="Study streak" />
          <StreakHeatmap activity={activity} streak={streak} />
        </Card>
      </Appear>

      <Appear delay={220}>
        <Card style={styles.card}>
          <SectionHeader title="Syllabus coverage" />
          <CoverageMeters coverage={coverage} />
        </Card>
      </Appear>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: TAB_BAR_SPACE,
  },
  subtitle: {
    opacity: 0.7,
    marginBottom: Spacing.md,
  },
  card: {
    marginBottom: Spacing.sm,
  },
});
