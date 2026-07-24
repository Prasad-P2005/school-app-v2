import { useMemo, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { EmptyState } from '@/components/ui/empty-state';
import { Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { ActivityDay } from '@/lib/types';
import { HeroStat } from './hero-stat';
import { COBALT_RAMP, cobaltForShare } from './palette';

interface StreakHeatmapProps {
  /** A contiguous run of days ending today — gaps are present with 0, not omitted. */
  activity: ActivityDay[];
  streak: { current: number; longest: number };
}

const MAX_CELL = 14;
const MIN_CELL = 6;
const CELL_GAP = 3;

/** Parses a `YYYY-MM-DD` string as a local date (avoids UTC off-by-one). */
function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

function formatShort(dateStr: string): string {
  return parseLocalDate(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/** Groups a chronological run of days into GitHub-style weekly columns, aligned to weekday rows (Sun=0..Sat=6). */
function buildWeeks(activity: ActivityDay[]): (ActivityDay | null)[][] {
  if (activity.length === 0) return [];
  const firstDow = parseLocalDate(activity[0].date).getDay();
  const padded: (ActivityDay | null)[] = [...Array(firstDow).fill(null), ...activity];
  const weeks: (ActivityDay | null)[][] = [];
  for (let i = 0; i < padded.length; i += 7) {
    weeks.push(padded.slice(i, i + 7));
  }
  return weeks;
}

/**
 * Study streak: a GitHub-style calendar heatmap over the returned activity
 * window, plus a hero streak figure. Zero-activity days render in a neutral
 * surface tint — never the lightest cobalt — so "no activity" reads as
 * genuinely absent rather than as a faint low value.
 */
export function StreakHeatmap({ activity, streak }: StreakHeatmapProps) {
  const [width, setWidth] = useState(0);
  const neutral = useThemeColor({}, 'surface');

  const weeks = useMemo(() => buildWeeks(activity), [activity]);
  const maxViews = useMemo(() => activity.reduce((max, d) => Math.max(max, d.topicViews), 0), [activity]);

  const hero = (
    <HeroStat
      value={`${streak.current} day${streak.current === 1 ? '' : 's'}`}
      caption={`longest streak: ${streak.longest} day${streak.longest === 1 ? '' : 's'}`}
    />
  );

  if (activity.length === 0) {
    return (
      <View>
        {hero}
        <EmptyState icon="calendar" title="No activity yet" hint="Open a topic to start your streak." />
      </View>
    );
  }

  const numWeeks = weeks.length;
  // Fit the grid to the measured width. MIN_CELL keeps cells tappable-ish at
  // normal window lengths, but it must NOT win against the container: clamping
  // up to MIN_CELL and then trusting the result would make `svgWidth` exceed
  // `width` once the window is long enough (~35 weeks at phone widths), and
  // neither this wrapper nor `Card` clips, so the grid would bleed out of the
  // card. The container always wins; cells go below MIN_CELL rather than spill.
  const fittedCell =
    numWeeks > 0 && width > 0 ? (width - CELL_GAP * (numWeeks - 1)) / numWeeks : MAX_CELL;
  const cellSize = Math.max(1, Math.min(MAX_CELL, Math.max(MIN_CELL, fittedCell), fittedCell));
  // Final backstop. Past ~52 weeks the inter-cell gaps alone can exceed the
  // container regardless of cell size, so clamp the canvas outright: a crowded
  // grid is recoverable, one that bleeds across the next card is not.
  const svgWidth =
    width > 0
      ? Math.min(width, numWeeks * cellSize + Math.max(numWeeks - 1, 0) * CELL_GAP)
      : numWeeks * cellSize + Math.max(numWeeks - 1, 0) * CELL_GAP;
  const svgHeight = 7 * cellSize + 6 * CELL_GAP;

  return (
    <View>
      {hero}

      <View
        onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
        style={{ minHeight: 7 * MAX_CELL + 6 * CELL_GAP }}>
        {width > 0 ? (
          <Svg width={svgWidth} height={svgHeight}>
            {weeks.map((week, wi) =>
              week.map((day, di) => {
                if (!day) return null;
                const x = wi * (cellSize + CELL_GAP);
                const y = di * (cellSize + CELL_GAP);
                const color = day.topicViews === 0 ? neutral : cobaltForShare(day.topicViews, maxViews);
                return <Rect key={`${wi}-${di}`} x={x} y={y} width={cellSize} height={cellSize} rx={2} fill={color} />;
              }),
            )}
          </Svg>
        ) : null}
      </View>

      <View style={styles.footerRow}>
        <ThemedText type="caption" style={styles.rangeText}>
          {formatShort(activity[0].date)} – {formatShort(activity[activity.length - 1].date)}
        </ThemedText>
        <View style={styles.legend}>
          <ThemedText type="caption" style={styles.legendLabel}>
            Less
          </ThemedText>
          <View style={[styles.swatch, { backgroundColor: neutral }]} />
          {COBALT_RAMP.map((c) => (
            <View key={c} style={[styles.swatch, { backgroundColor: c }]} />
          ))}
          <ThemedText type="caption" style={styles.legendLabel}>
            More
          </ThemedText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  rangeText: {
    opacity: 0.6,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  legendLabel: {
    opacity: 0.6,
    marginHorizontal: 2,
  },
  swatch: {
    width: 10,
    height: 10,
    borderRadius: 3,
    overflow: 'hidden',
  },
});
