import { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { EmptyState } from '@/components/ui/empty-state';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { ScorePoint } from '@/lib/types';
import { HeroStat } from './hero-stat';
import { LINE_COLOR } from './palette';

interface ScoreTrendChartProps {
  /** Chronological, oldest first — same order the API returns. */
  scores: ScorePoint[];
}

const CHART_HEIGHT = 132;
const PAD_X = 10;
/** Extra top padding leaves room for the direct label above the last point. */
const PAD_TOP = 26;
const PAD_BOTTOM = 10;
const GRID_MARKS = [0, 50, 100];

/**
 * Test scores over time: a hero average above a single-series line chart with
 * a soft area fill. One series ⇒ no legend (the section title names it) and
 * only the last point is direct-labelled — never a number on every point.
 */
export function ScoreTrendChart({ scores }: ScoreTrendChartProps) {
  const [width, setWidth] = useState(0);
  const gridColor = useThemeColor({}, 'border');

  if (scores.length === 0) {
    return (
      <EmptyState icon="file-text" title="No tests yet" hint="Your score trend will appear after your first test." />
    );
  }

  const average = Math.round(scores.reduce((sum, s) => sum + s.percent, 0) / scores.length);
  const hero = (
    <HeroStat value={`${average}%`} caption={`across ${scores.length} test${scores.length === 1 ? '' : 's'}`} />
  );

  // Fewer than 2 points can't form a meaningful line — the hero figure carries
  // the section alone rather than drawing a one-point "line".
  if (scores.length < 2) {
    return hero;
  }

  const innerWidth = Math.max(width - PAD_X * 2, 1);
  const innerHeight = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;
  const n = scores.length;

  const points = scores.map((s, i) => ({
    x: PAD_X + (i / (n - 1)) * innerWidth,
    y: PAD_TOP + (1 - Math.max(0, Math.min(100, s.percent)) / 100) * innerHeight,
  }));

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const baseline = CHART_HEIGHT - PAD_BOTTOM;
  const areaPath = `${linePath} L ${points[n - 1].x} ${baseline} L ${points[0].x} ${baseline} Z`;

  const last = points[n - 1];
  const lastLabel = `${scores[n - 1].percent}%`;

  return (
    <View>
      {hero}
      <View onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)} style={{ height: CHART_HEIGHT }}>
        {width > 0 ? (
          <Svg width={width} height={CHART_HEIGHT}>
            <Defs>
              <LinearGradient id="scoreArea" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={LINE_COLOR} stopOpacity={0.22} />
                <Stop offset="1" stopColor={LINE_COLOR} stopOpacity={0} />
              </LinearGradient>
            </Defs>

            {/* Recessive reference gridlines — hairline, muted, never competing with the data. */}
            {GRID_MARKS.map((mark) => {
              const y = PAD_TOP + (1 - mark / 100) * innerHeight;
              return (
                <Line key={mark} x1={PAD_X} y1={y} x2={width - PAD_X} y2={y} stroke={gridColor} strokeWidth={1} opacity={0.15} />
              );
            })}

            <Path d={areaPath} fill="url(#scoreArea)" stroke="none" />
            <Path d={linePath} fill="none" stroke={LINE_COLOR} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            {/* Marker only where labelled (the last point) — ≥8px diameter. */}
            <Circle cx={last.x} cy={last.y} r={5} fill={LINE_COLOR} stroke="#ffffff" strokeWidth={1.5} />
          </Svg>
        ) : null}

        {width > 0 ? (
          <View
            pointerEvents="none"
            style={[styles.lastLabel, { left: Math.min(Math.max(last.x - 20, 0), width - 40), top: Math.max(last.y - 24, 0) }]}>
            <ThemedText type="small" style={styles.lastLabelText}>
              {lastLabel}
            </ThemedText>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  lastLabel: {
    position: 'absolute',
    width: 40,
    alignItems: 'center',
  },
  lastLabelText: {
    opacity: 0.85,
  },
});
