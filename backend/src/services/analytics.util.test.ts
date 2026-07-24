import { describe, expect, it } from 'vitest';

import {
  addUtcDays,
  buildActivityWindow,
  computeStreak,
  groupCountsByDate,
  roundPercent,
  shouldRecordView,
  startOfUtcDay,
  toDateKey,
  type ActivityDay,
} from './analytics.util.js';

describe('roundPercent', () => {
  it('is 0 when the denominator is 0 (never NaN/Infinity)', () => {
    expect(roundPercent(0, 0)).toBe(0);
    expect(roundPercent(5, 0)).toBe(0);
    expect(Number.isNaN(roundPercent(0, 0))).toBe(false);
  });

  it('rounds to the nearest integer', () => {
    expect(roundPercent(1, 3)).toBe(33); // 33.33...
    expect(roundPercent(2, 3)).toBe(67); // 66.66...
    expect(roundPercent(1, 8)).toBe(13); // 12.5 -> rounds up
  });

  it('is 100 for a perfect score and 0 for a zero score', () => {
    expect(roundPercent(10, 10)).toBe(100);
    expect(roundPercent(0, 10)).toBe(0);
  });
});

describe('toDateKey / startOfUtcDay / addUtcDays', () => {
  it('formats a UTC date as YYYY-MM-DD regardless of time-of-day', () => {
    expect(toDateKey(new Date('2026-07-22T23:59:59.999Z'))).toBe('2026-07-22');
    expect(toDateKey(new Date('2026-07-22T00:00:00.000Z'))).toBe('2026-07-22');
  });

  it('startOfUtcDay normalizes to midnight UTC', () => {
    const start = startOfUtcDay(new Date('2026-07-22T15:30:00.000Z'));
    expect(start.toISOString()).toBe('2026-07-22T00:00:00.000Z');
  });

  it('addUtcDays shifts by whole days, including across month boundaries', () => {
    const d = addUtcDays(new Date('2026-07-01T00:00:00.000Z'), -1);
    expect(toDateKey(d)).toBe('2026-06-30');
  });
});

describe('groupCountsByDate', () => {
  it('counts multiple timestamps on the same UTC day together', () => {
    const counts = groupCountsByDate([
      new Date('2026-07-20T01:00:00.000Z'),
      new Date('2026-07-20T23:00:00.000Z'),
      new Date('2026-07-21T05:00:00.000Z'),
    ]);
    expect(counts.get('2026-07-20')).toBe(2);
    expect(counts.get('2026-07-21')).toBe(1);
    expect(counts.size).toBe(2);
  });

  it('returns an empty map for no timestamps', () => {
    expect(groupCountsByDate([]).size).toBe(0);
  });
});

describe('buildActivityWindow', () => {
  it('produces a contiguous run of exactly `days` entries ending on endDate', () => {
    const end = new Date('2026-07-22T12:00:00.000Z');
    const window = buildActivityWindow(new Map(), end, 84);
    expect(window).toHaveLength(84);
    expect(window[window.length - 1].date).toBe('2026-07-22');
    expect(window[0].date).toBe(toDateKey(addUtcDays(end, -83)));
  });

  it('never omits a day with no activity — it appears with topicViews: 0', () => {
    const end = new Date('2026-07-10T00:00:00.000Z');
    const counts = new Map([
      ['2026-07-08', 3],
      // 2026-07-09 has no entry: must still appear as 0, not be skipped.
      ['2026-07-10', 1],
    ]);
    const window = buildActivityWindow(counts, end, 3);
    expect(window).toEqual([
      { date: '2026-07-08', topicViews: 3 },
      { date: '2026-07-09', topicViews: 0 },
      { date: '2026-07-10', topicViews: 1 },
    ]);
  });
});

function days(pattern: number[]): ActivityDay[] {
  return pattern.map((topicViews, i) => ({ date: `d${i}`, topicViews }));
}

describe('computeStreak', () => {
  it('is {0, 0} for an empty window', () => {
    expect(computeStreak([])).toEqual({ current: 0, longest: 0 });
  });

  it('a single studied day is a streak of 1', () => {
    expect(computeStreak(days([1]))).toEqual({ current: 1, longest: 1 });
  });

  it('a single unstudied day is a streak of 0', () => {
    expect(computeStreak(days([0]))).toEqual({ current: 0, longest: 0 });
  });

  it('a gap breaks the current streak but longest reflects the best run', () => {
    // studied, not studied, studied -> the trailing run is length 1, even
    // though there was an earlier run of length 1 too.
    expect(computeStreak(days([1, 0, 1]))).toEqual({ current: 1, longest: 1 });
  });

  it('a longer run before a gap is reported as longest even though it is not current', () => {
    // 3-day run, gap, then a single day: current is the trailing 1, longest is 3.
    expect(computeStreak(days([1, 1, 1, 0, 1]))).toEqual({ current: 1, longest: 3 });
  });

  it('a run ending yesterday still counts as current (today not yet studied)', () => {
    // studied on days 0-1, NOT studied "today" (the last day).
    expect(computeStreak(days([1, 1, 0]))).toEqual({ current: 2, longest: 2 });
  });

  it('a run ending today counts as current', () => {
    expect(computeStreak(days([0, 1, 1]))).toEqual({ current: 2, longest: 2 });
  });

  it('two unstudied days at the end (today and yesterday both blank) zeroes the current streak', () => {
    expect(computeStreak(days([1, 1, 0, 0]))).toEqual({ current: 0, longest: 2 });
  });

  it('an entirely inactive window is {0, 0}', () => {
    expect(computeStreak(days([0, 0, 0, 0]))).toEqual({ current: 0, longest: 0 });
  });

  it('an entirely active window has current === longest === length', () => {
    expect(computeStreak(days([1, 1, 1, 1]))).toEqual({ current: 4, longest: 4 });
  });
});

describe('shouldRecordView', () => {
  const now = new Date('2026-07-22T12:00:00.000Z');
  const windowMs = 10 * 60 * 1000; // 10 minutes

  it('records when there is no prior view', () => {
    expect(shouldRecordView(null, now, windowMs)).toBe(true);
    expect(shouldRecordView(undefined, now, windowMs)).toBe(true);
  });

  it('suppresses a repeat view inside the dedupe window', () => {
    const last = new Date(now.getTime() - 60_000); // 1 minute ago
    expect(shouldRecordView(last, now, windowMs)).toBe(false);
  });

  it('records again once the dedupe window has fully elapsed', () => {
    const last = new Date(now.getTime() - windowMs);
    expect(shouldRecordView(last, now, windowMs)).toBe(true);
    const justBefore = new Date(now.getTime() - windowMs + 1);
    expect(shouldRecordView(justBefore, now, windowMs)).toBe(false);
  });
});
