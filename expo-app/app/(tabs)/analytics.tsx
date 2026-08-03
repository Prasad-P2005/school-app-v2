import { useCallback } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Appear } from '@/components/ui/appear';
import { BrandHeader } from '@/components/ui/brand-header';
import { CoverageMeters } from '@/components/ui/charts/coverage-meters';
import { ScoreTrendChart } from '@/components/ui/charts/score-trend-chart';
import { StreakHeatmap } from '@/components/ui/charts/streak-heatmap';
import { SubjectAccuracyChart } from '@/components/ui/charts/subject-accuracy-chart';
import { ErrorView } from '@/components/ui/error-view';
import { HexBadge } from '@/components/ui/hex-badge';
import { Loading } from '@/components/ui/loading';
import { Panel } from '@/components/ui/panel';
import { Fonts, FontSizes, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api } from '@/lib/api';
import type { Analytics } from '@/lib/types';

/** Breathing room under the last panel. */
const BOTTOM_SPACE = Spacing.xxl;

/**
 * Progress & analytics tab: four focused charts (score trend, subject accuracy,
 * study streak, syllabus coverage) each built from `Analytics`. Every section
 * degrades to its own quiet empty state — a brand-new student has no scores, no
 * activity and 0% coverage, and that's a normal render, not an error.
 *
 * Wears the same shell as the other tabs: plum band on top, flat bordered
 * panels below. The three summary hexes in the band repeat the home screen's
 * credit badge so a number in a hexagon means the same thing app-wide.
 */
export default function AnalyticsScreen() {
  const tint = useThemeColor({}, 'tint');
  const onTint = useThemeColor({}, 'onTint');

  const fetcher = useCallback((signal: AbortSignal) => api.getAnalytics({ signal }), []);
  const { data, loading, error, refreshing, refetch } = useApi<Analytics>(fetcher);

  if (loading) return <Loading label="Loading analytics…" />;
  if (error) return <ErrorView message={error} onRetry={() => refetch()} />;

  const scores = data?.scores ?? [];
  const subjectAccuracy = data?.subjectAccuracy ?? [];
  const activity = data?.activity ?? [];
  const streak = data?.streak ?? { current: 0, longest: 0 };
  const coverage = data?.coverage ?? [];

  const averageScore = scores.length
    ? Math.round(scores.reduce((sum, s) => sum + s.percent, 0) / scores.length)
    : 0;
  const averageCoverage = coverage.length
    ? Math.round(coverage.reduce((sum, c) => sum + c.percent, 0) / coverage.length)
    : 0;

  const summary = [
    { key: 'tests', label: 'Tests', value: scores.length },
    { key: 'average', label: 'Average', value: averageScore },
    { key: 'streak', label: 'Day streak', value: streak.current },
    { key: 'covered', label: 'Covered', value: averageCoverage },
  ];

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => refetch(true)}
          tintColor={tint}
          colors={[tint]}
        />
      }>
      <BrandHeader title="Analytics" subtitle="How your learning is going">
        <View style={styles.summary}>
          {summary.map((item) => (
            <View key={item.key} style={styles.summaryItem}>
              <HexBadge label={String(item.value).padStart(2, '0')} color="#ffffff33" width={38} height={42} />
              <Text style={[styles.summaryLabel, { color: onTint }]} numberOfLines={1}>
                {item.label}
              </Text>
            </View>
          ))}
        </View>
      </BrandHeader>

      <View style={styles.body}>
        <Appear delay={40}>
          <Panel title="Test scores" subtitle="Every test you have submitted, oldest first">
            <ScoreTrendChart scores={scores} />
          </Panel>
        </Appear>

        <Appear delay={100}>
          <Panel title="Subject accuracy" subtitle="Correct answers as a share of what you attempted">
            <SubjectAccuracyChart data={subjectAccuracy} />
          </Panel>
        </Appear>

        <Appear delay={160}>
          <Panel title="Study streak" subtitle="Days you opened at least one topic">
            <StreakHeatmap activity={activity} streak={streak} />
          </Panel>
        </Appear>

        <Appear delay={220}>
          <Panel title="Syllabus coverage" subtitle="How much of each subject you have opened">
            <CoverageMeters coverage={coverage} />
          </Panel>
        </Appear>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingBottom: BOTTOM_SPACE },
  summary: {
    flexDirection: 'row',
    marginTop: Spacing.xl,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  summaryLabel: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.semibold,
    opacity: 0.9,
  },
  body: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    gap: Spacing.lg,
  },
});
