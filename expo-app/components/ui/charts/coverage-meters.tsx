import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { EmptyState } from '@/components/ui/empty-state';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Fonts, Spacing } from '@/constants/theme';
import type { SubjectCoverage } from '@/lib/types';
import { BRAND_RAMP, LINE_COLOR } from './palette';

interface CoverageMetersProps {
  coverage: SubjectCoverage[];
}

/**
 * Syllabus coverage: one meter per subject, deliberately not a pie/donut —
 * meters keep every subject comparable at a glance. Reuses the app's
 * `ProgressBar` on the same cobalt ramp as the rest of this screen (pale
 * track, solid cobalt fill).
 */
export function CoverageMeters({ coverage }: CoverageMetersProps) {
  if (coverage.length === 0) {
    return (
      <EmptyState icon="book" title="No coverage yet" hint="Coverage fills in as you open topics in each subject." />
    );
  }

  return (
    <View style={styles.container}>
      {coverage.map((subject) => {
        const percent = Math.max(0, Math.min(100, subject.percent));
        return (
          <View key={subject.subjectId} style={styles.row}>
            <View style={styles.header}>
              <ThemedText type="small" numberOfLines={1} style={styles.name}>
                {subject.subjectName}
              </ThemedText>
              <ThemedText type="small" style={styles.percent}>
                {percent}%
              </ThemedText>
            </View>
            <ProgressBar progress={percent / 100} color={LINE_COLOR} trackColor={BRAND_RAMP[0]} height={8} />
            <ThemedText type="caption" style={styles.caption}>
              {subject.viewedTopics} / {subject.totalTopics} topics
            </ThemedText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
  },
  row: {
    gap: 6,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  name: {
    flex: 1,
    fontFamily: Fonts.semibold,
  },
  percent: {
    opacity: 0.7,
  },
  caption: {
    opacity: 0.6,
  },
});
