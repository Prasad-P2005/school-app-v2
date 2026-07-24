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
  date: string; // YYYY-MM-DD, in the student's timezone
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

/**
 * `YYYY-MM-DD` for the calendar day `date` falls on **in `timeZone`**.
 *
 * Which day a study session belongs to is a local-calendar question, not a UTC
 * one: an IST student studying at 22:30 IST is at 17:00Z the same day, but at
 * 04:00 IST they are still at 22:30Z *the previous* UTC day. Bucketing in UTC
 * therefore splits one local evening across two days and silently breaks the
 * student's streak. `timeZone` defaults to UTC so the pure helpers stay usable
 * (and testable) without a student context.
 */
export function toDateKey(date: Date, timeZone = 'UTC'): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

/**
 * `timeZone`'s offset from UTC at a given instant, in milliseconds (positive
 * east of Greenwich). Derived by asking Intl what wall-clock time the instant
 * shows there, so it accounts for DST without a timezone database of our own.
 */
function zoneOffsetMs(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(instant);
  const part = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const wallClockAsUtc = Date.UTC(
    part('year'),
    part('month') - 1,
    part('day'),
    part('hour'),
    part('minute'),
    part('second'),
  );
  return wallClockAsUtc - instant.getTime();
}

/**
 * A `YYYY-MM-DD` key shifted by whole days. Operates on the calendar date
 * alone, so unlike shifting a timestamp it can never be knocked onto the wrong
 * day by a DST transition.
 */
export function addDaysToKey(key: string, days: number): string {
  return toDateKey(addUtcDays(new Date(`${key}T00:00:00.000Z`), days));
}

/** Whole days from `fromKey` to `toKey`; negative when `toKey` is earlier. */
export function daysBetweenKeys(fromKey: string, toKey: string): number {
  const ms = Date.parse(`${toKey}T00:00:00.000Z`) - Date.parse(`${fromKey}T00:00:00.000Z`);
  return Math.round(ms / 86_400_000);
}

/**
 * The UTC instant at which `dateKey` begins in `timeZone` — the lower bound to
 * hand a `viewed_at >= ?` query so it returns exactly the days the heatmap
 * will render (for IST, 18:30Z the previous day).
 */
export function zonedDayStartUtc(dateKey: string, timeZone = 'UTC'): Date {
  const utcMidnight = new Date(`${dateKey}T00:00:00.000Z`);
  return new Date(utcMidnight.getTime() - zoneOffsetMs(utcMidnight, timeZone));
}

/** Buckets raw view timestamps into a `dateKey -> count` map (`timeZone` calendar day). */
export function groupCountsByDate(timestamps: Date[], timeZone = 'UTC'): Map<string, number> {
  const counts = new Map<string, number>();
  for (const timestamp of timestamps) {
    const key = toDateKey(timestamp, timeZone);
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
export function buildActivityWindow(
  countsByDate: Map<string, number>,
  endDate: Date,
  days: number,
  timeZone = 'UTC',
): ActivityDay[] {
  return buildActivityWindowEndingOn(countsByDate, toDateKey(endDate, timeZone), days);
}

/**
 * As {@link buildActivityWindow}, but anchored on a `YYYY-MM-DD` key that has
 * already been resolved in the student's timezone. Callers that need both the
 * heatmap and an all-time streak share one "today" key this way, so the two
 * can never disagree about which day it is.
 */
export function buildActivityWindowEndingOn(
  countsByDate: Map<string, number>,
  endKey: string,
  days: number,
): ActivityDay[] {
  const result: ActivityDay[] = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const key = addDaysToKey(endKey, -offset);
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
