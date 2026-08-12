import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { EmptyState } from '@/components/ui/empty-state';
import { Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { SubjectAccuracy } from '@/lib/types';
import { rampForPercent } from './palette';

interface SubjectAccuracyChartProps {
  data: SubjectAccuracy[];
}

const BAR_HEIGHT = 12;

/**
 * Per-subject accuracy: a horizontal bar per subject (names are long, so
 * horizontal avoids rotated labels), sorted high → low. The ramp itself
 * encodes the value — darker cobalt for a higher percent — and the printed
 * percent at the row end confirms it precisely.
 */
export function SubjectAccuracyChart({ data }: SubjectAccuracyChartProps) {
  const track = useThemeColor({}, 'surface');

  if (data.length === 0) {
    return (
      <EmptyState icon="list" title="No accuracy data yet" hint="Complete a test in a subject to see its accuracy here." />
    );
  }

  const sorted = [...data].sort((a, b) => b.percent - a.percent);

  return (
    <View style={styles.container}>
      {sorted.map((subject) => {
        const percent = Math.max(0, Math.min(100, subject.percent));
        const color = rampForPercent(percent);
        return (
          <View key={subject.subjectId} style={styles.row}>
            <ThemedText type="small" numberOfLines={1} ellipsizeMode="tail" style={styles.label}>
              {subject.subjectName}
            </ThemedText>
            <View style={[styles.track, { backgroundColor: track }]}>
              <View style={[styles.fill, { width: `${percent}%`, backgroundColor: color }]} />
            </View>
            <ThemedText type="small" style={styles.value}>
              {percent}%
            </ThemedText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  // 2px gap between adjacent bars — a compact, thin-marks bar chart rather
  // than a spaced-out list.
  container: {
    gap: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  label: {
    flexBasis: '34%',
    opacity: 0.85,
  },
  track: {
    flex: 1,
    height: BAR_HEIGHT,
    borderRadius: Radius.sm,
    overflow: 'hidden',
  },
  // Rounded only on the data (end) edge; the start stays square, anchored to
  // the shared baseline like every other bar.
  fill: {
    height: '100%',
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
  },
  value: {
    width: 36,
    textAlign: 'right',
    opacity: 0.8,
  },
});
