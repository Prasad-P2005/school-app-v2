/**
 * Pure helpers behind the student analytics endpoints (`GET /progress/ongoing`,
 * `GET /analytics`) plus the view-dedupe decision on `POST /topics/:id/view`.
 *
 * Deliberately dependency-free (no `db` import) so the risky arithmetic —
 * percent rounding, divide-by-zero, contiguous date-window construction, and
 * streak counting — can be unit tested without a database. The service layer
 * (`student.service.ts`) does all the querying and calls these with plain
 * data.
 */

export interface ActivityDay {
  date: string; // YYYY-MM-DD (UTC)
  topicViews: number;
}

export interface Streak {
  current: number;
  longest: number;
}

/**
 * A 0-100 integer percentage, rounded, and never NaN/Infinity. Every
 * "percent" field in the analytics payload (subject accuracy, coverage,
 * ongoing-progress, per-test score) goes through this — a subject with no
 * topics or a student with no attempts must read as 0%, not a crash.
 */
export function roundPercent(numerator: number, denominator: number): number {
  if (!denominator) return 0;
  const pct = (numerator / denominator) * 100;
  return Number.isFinite(pct) ? Math.round(pct) : 0;
}

/** Midnight UTC of the given instant's calendar date. */
export function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

/** `date` shifted by `days` (may be negative), preserving UTC midnight alignment. */
export function addUtcDays(date: Date, days: number): Date {
  const shifted = new Date(date);
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return shifted;
}

/** `YYYY-MM-DD` for `date`'s UTC calendar day. */
export function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Buckets raw view timestamps into a `dateKey -> count` map (UTC calendar day). */
export function groupCountsByDate(timestamps: Date[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const timestamp of timestamps) {
    const key = toDateKey(timestamp);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

/**
 * Builds a contiguous, gap-free run of `days` calendar days ending on
 * `endDate`'s UTC date (inclusive). Days absent from `countsByDate` get
 * `topicViews: 0` — the heatmap and the streak calculation both depend on
 * there being no missing days, only zero-value ones.
 */
export function buildActivityWindow(countsByDate: Map<string, number>, endDate: Date, days: number): ActivityDay[] {
  const end = startOfUtcDay(endDate);
  const result: ActivityDay[] = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const key = toDateKey(addUtcDays(end, -offset));
    result.push({ date: key, topicViews: countsByDate.get(key) ?? 0 });
  }
  return result;
}

/**
 * `current`: consecutive studied days ending today, OR ending yesterday if
 * today has no activity yet (a live streak isn't zeroed just because the
 * student hasn't opened the app yet today). `longest`: the best such run
 * anywhere in the window. `activity` must be contiguous and in ascending
 * date order (the last element is "today") — see {@link buildActivityWindow}.
 */
export function computeStreak(activity: ActivityDay[]): Streak {
  const n = activity.length;
  if (n === 0) return { current: 0, longest: 0 };

  const studied = activity.map((day) => day.topicViews > 0);

  let longest = 0;
  let run = 0;
  for (const day of studied) {
    run = day ? run + 1 : 0;
    if (run > longest) longest = run;
  }

  function runEndingAt(index: number): number {
    let count = 0;
    for (let i = index; i >= 0 && studied[i]; i -= 1) count += 1;
    return count;
  }

  let current = 0;
  if (studied[n - 1]) {
    current = runEndingAt(n - 1);
  } else if (n >= 2 && studied[n - 2]) {
    current = runEndingAt(n - 2);
  }

  return { current, longest };
}

/**
 * Whether a new `topic_views` row should be written, given the most recent
 * existing view of the same topic by the same user. `POST /topics/:id/view`
 * is cheap, authenticated-but-not-quite-trusted write traffic (a screen that
 * calls it on focus, a client retry, a user mashing the button) — without a
 * debounce, hammering it would inflate the activity heatmap and bloat the
 * event log with rows that don't represent a new engagement. See the service
 * for the chosen window.
 */
export function shouldRecordView(lastViewedAt: Date | null | undefined, now: Date, dedupeWindowMs: number): boolean {
  if (!lastViewedAt) return true;
  return now.getTime() - lastViewedAt.getTime() >= dedupeWindowMs;
}
