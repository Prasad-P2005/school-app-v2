import 'dotenv/config';
import { randomUUID } from 'node:crypto';

import { and, asc, eq, inArray, isNull } from 'drizzle-orm';

import { pool } from '../src/config/db.js';
import { logger } from '../src/config/logger.js';
import { db } from '../src/db/index.js';
import {
  chapters,
  contentProgress,
  questions,
  studentProfiles,
  subjects,
  testAttempts,
  tests,
  topicViews,
  topics,
} from '../src/db/schema/index.js';

/**
 * Seeds realistic analytics history (topic views + test attempts) for every
 * user that already has a student profile, scoped to that user's standard, so
 * the analytics tab, the streak/heatmap, coverage meters and the "continue
 * learning" card all show meaningful data in development.
 *
 * It also seeds a handful of `content_progress` completions in one "showcase"
 * chapter (the first chapter of the first subject of the user's standard) so
 * the playful chapter path shows done, next and later nodes together — see
 * §11 of `docs/superpowers/specs/2026-08-16-playful-lessons-design.md`. Tests
 * are never written to `content_progress` (a `test_attempts` row is what
 * makes a test "done"); the test attempts seeded below already do that job
 * for whichever tests happen to be drawn.
 *
 * Re-running always RESETS: it deletes the seeded users' existing
 * `topic_views` / `test_attempts` / `content_progress` and inserts a fresh,
 * deterministic set. Auth/user/admin/content tables are never touched.
 *
 * IMPORTANT — run order: this reads `student_profiles`, `topics` and `tests`,
 * all of which `seed-data.ts` deletes and recreates. Run this AFTER seed:data
 * (and after onboarding, since seed:data wipes profiles). If no profiled users
 * exist it seeds nothing and says so — it never invents auth users.
 *
 * Everything below buckets by **UTC calendar day** to match `analytics.util.ts`
 * (`toDateKey` → `date.toISOString().slice(0,10)`); timestamps are placed at
 * UTC-noon-plus-minutes so a view can never straddle a day boundary.
 */

/** Deterministic PRNG (mulberry32) so a given user's history is stable across runs. */
function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable 32-bit hash of a string, used to seed the per-user PRNG. */
function hashSeed(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Fisher–Yates using the supplied rng; returns a new array. */
function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** A Date at 12:00 UTC on (today − offsetDays), plus `minute` minutes. */
function utcNoon(today: Date, offsetDays: number, minute = 0): Date {
  const d = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate(), 12, minute, 0, 0),
  );
  d.setUTCDate(d.getUTCDate() - offsetDays);
  return d;
}

/**
 * Day offsets (from today, 0 = today) that carry study activity. Chosen to make
 * the streak and heatmap legible:
 *  - 0..5   → a live 6-day current streak (ends today).
 *  - gap at 6..11.
 *  - 12..20 → a past 9-day run, so `longest` reads 9.
 *  - scattered isolated days for heatmap texture, all inside the 84-day window.
 */
const ACTIVITY_OFFSETS = [
  0, 1, 2, 3, 4, 5,
  12, 13, 14, 15, 16, 17, 18, 19, 20,
  24, 31, 38, 45, 58, 70,
];

/** Fraction of each subject's topics to mark as viewed → varied coverage bars. */
const COVERAGE_FRACTION = [0.7, 0.5, 0.34];

interface SubjectContent {
  subjectId: string;
  name: string;
  topicIds: string[];
  tests: { id: string; total: number }[];
}

async function loadContentByStandard(): Promise<Map<string, SubjectContent[]>> {
  const subjectRows = await db
    .select({ id: subjects.id, name: subjects.name, standardId: subjects.standardId })
    .from(subjects)
    .where(isNull(subjects.deletedAt));

  const topicRows = await db
    .select({ id: topics.id, subjectId: chapters.subjectId })
    .from(topics)
    .innerJoin(chapters, eq(topics.chapterId, chapters.id))
    .where(and(isNull(topics.deletedAt), isNull(chapters.deletedAt)));

  const testRows = await db
    .select({ id: tests.id, subjectId: chapters.subjectId })
    .from(tests)
    .innerJoin(chapters, eq(tests.chapterId, chapters.id))
    .where(and(isNull(tests.deletedAt), isNull(chapters.deletedAt)));

  const questionRows = await db
    .select({ testId: questions.testId })
    .from(questions)
    .where(isNull(questions.deletedAt));
  const questionCount = new Map<string, number>();
  for (const q of questionRows) questionCount.set(q.testId, (questionCount.get(q.testId) ?? 0) + 1);

  const topicsBySubject = new Map<string, string[]>();
  for (const t of topicRows) {
    const list = topicsBySubject.get(t.subjectId) ?? [];
    list.push(t.id);
    topicsBySubject.set(t.subjectId, list);
  }

  const testsBySubject = new Map<string, { id: string; total: number }[]>();
  for (const t of testRows) {
    const list = testsBySubject.get(t.subjectId) ?? [];
    // Record a realistic quiz length rather than the raw 4-question sample, so the
    // score-trend line has smooth (not 0/25/50/75/100-only) percentages.
    list.push({ id: t.id, total: Math.max(questionCount.get(t.id) ?? 0, 10) });
    testsBySubject.set(t.subjectId, list);
  }

  const byStandard = new Map<string, SubjectContent[]>();
  for (const s of subjectRows) {
    const list = byStandard.get(s.standardId) ?? [];
    list.push({
      subjectId: s.id,
      name: s.name,
      topicIds: topicsBySubject.get(s.id) ?? [],
      tests: testsBySubject.get(s.id) ?? [],
    });
    byStandard.set(s.standardId, list);
  }
  return byStandard;
}

/**
 * Per standard, the topic ids (in `order`) of one "showcase" chapter — the
 * first chapter (`order = 1`) of the first subject (`order = 1`) — used to
 * seed a mix of done/next/later completions. Picked by position rather than
 * by title so this keeps working if the seed content is reworded; `seed-data.
 * ts` numbers subjects and chapters from 1, so this always lands on the same
 * chapter it does today (Class 1 English, "Unit 1: My First Day at School"),
 * which already has a video topic, a non-video topic, a test and a practice
 * — every node picture the chapter path can draw (§6.2 of the design spec).
 */
async function loadShowcaseChapterTopicsByStandard(): Promise<Map<string, string[]>> {
  const rows = await db
    .select({ standardId: subjects.standardId, topicId: topics.id })
    .from(topics)
    .innerJoin(chapters, and(eq(topics.chapterId, chapters.id), eq(chapters.order, 1), isNull(chapters.deletedAt)))
    .innerJoin(subjects, and(eq(chapters.subjectId, subjects.id), eq(subjects.order, 1), isNull(subjects.deletedAt)))
    .where(isNull(topics.deletedAt))
    .orderBy(asc(topics.order));

  const byStandard = new Map<string, string[]>();
  for (const row of rows) {
    const list = byStandard.get(row.standardId) ?? [];
    list.push(row.topicId);
    byStandard.set(row.standardId, list);
  }
  return byStandard;
}

/** How many of the showcase chapter's (ordered) topics to mark done, leaving the rest for "next"/"later". */
const SHOWCASE_DONE_COUNT = 3;

interface GeneratedRows {
  views: (typeof topicViews.$inferInsert)[];
  attempts: (typeof testAttempts.$inferInsert)[];
  completions: (typeof contentProgress.$inferInsert)[];
  coverageSummary: string;
}

function generateForUser(
  userId: string,
  subjectsForStandard: SubjectContent[],
  showcaseTopicIds: string[],
  today: Date,
): GeneratedRows {
  const rng = makeRng(hashSeed(userId));
  const views: (typeof topicViews.$inferInsert)[] = [];
  const attempts: (typeof testAttempts.$inferInsert)[] = [];

  // ── Completions: the first few topics of the showcase chapter, in order,
  // so its path shows done, next and later nodes together. Left undone on
  // purpose: at least one topic (the "next" node), plus its practice and
  // test (completing those would need a real practice/test-submission flow,
  // not just a content_progress row — see content-progress.ts).
  const completions: (typeof contentProgress.$inferInsert)[] = showcaseTopicIds
    .slice(0, SHOWCASE_DONE_COUNT)
    .map((topicId) => ({ id: randomUUID(), userId, topicId }));

  // ── Coverage: pick a varied fraction of each subject's topics as "viewed". ──
  const coveredBySubject = subjectsForStandard.map((subject, i) => {
    const frac = COVERAGE_FRACTION[i % COVERAGE_FRACTION.length];
    const count = Math.max(subject.topicIds.length ? 1 : 0, Math.round(subject.topicIds.length * frac));
    return { subject, topicIds: shuffle(subject.topicIds, rng).slice(0, count) };
  });
  const allCoveredTopics = coveredBySubject.flatMap((c) => c.topicIds);
  const coverageSummary = coveredBySubject
    .map((c) => `${c.subject.name} ${c.topicIds.length}/${c.subject.topicIds.length}`)
    .join(', ');

  if (allCoveredTopics.length > 0) {
    // Spread every covered topic across the activity days (round-robin) so each
    // one is viewed at least once — that's what the coverage meters count.
    ACTIVITY_OFFSETS.forEach((offset, dayIndex) => {
      const perDay = 1 + Math.floor(rng() * 3); // 1–3 views that day
      for (let k = 0; k < perDay; k += 1) {
        const topicId = allCoveredTopics[(dayIndex + k) % allCoveredTopics.length];
        views.push({ id: randomUUID(), userId, topicId, viewedAt: utcNoon(today, offset, k * 7) });
      }
    });

    // The "continue learning" card resumes the most-recent view, so make the very
    // latest event a mid-list topic in the first subject — a partial, sensible
    // progress state rather than the last topic of the course.
    const primary = coveredBySubject.find((c) => c.topicIds.length > 0);
    if (primary) {
      const resumeTopic = primary.topicIds[Math.floor(primary.topicIds.length / 2)];
      views.push({ id: randomUUID(), userId, topicId: resumeTopic, viewedAt: utcNoon(today, 0, 59) });
    }
  }

  // ── Test attempts: ~10 over the last ~40 days, improving, across all subjects. ──
  const allTests = subjectsForStandard.flatMap((s) => s.tests.map((t) => ({ ...t, subject: s.name })));
  if (allTests.length > 0) {
    const ATTEMPTS = 10;
    for (let i = 0; i < ATTEMPTS; i += 1) {
      const test = allTests[i % allTests.length]; // cycle subjects so accuracy has multiple bars
      const dayOffset = Math.round(40 - (i / (ATTEMPTS - 1)) * 38); // 40 → 2, oldest first
      // Improving trend with mild jitter, clamped to a believable band.
      const target = 45 + (i / (ATTEMPTS - 1)) * 40 + (rng() * 12 - 6);
      const pct = Math.max(30, Math.min(100, target));
      const score = Math.max(0, Math.min(test.total, Math.round((pct / 100) * test.total)));
      attempts.push({
        id: randomUUID(),
        userId,
        testId: test.id,
        score,
        total: test.total,
        submittedAt: utcNoon(today, dayOffset, i),
      });
    }
  }

  return { views, attempts, completions, coverageSummary };
}

async function main(): Promise<void> {
  const profiles = await db
    .select({ userId: studentProfiles.userId, standardId: studentProfiles.standardId, fullName: studentProfiles.fullName })
    .from(studentProfiles);

  if (profiles.length === 0) {
    logger.warn(
      'No student profiles found — nothing to seed. Onboard a student (or run seed:data + onboarding) first.',
    );
    await pool.end();
    // `pool.end()` is not idempotent — pg-pool throws "Called end on pool more
    // than once" on a second call. Returning here would fall through to the
    // unconditional `pool.end()` at the bottom of the file, so exit directly
    // (the sibling seed scripts do the same after their early teardown).
    process.exit(0);
  }

  const contentByStandard = await loadContentByStandard();
  const showcaseTopicsByStandard = await loadShowcaseChapterTopicsByStandard();
  const today = new Date();

  const userIds = profiles.map((p) => p.userId);
  let totalViews = 0;
  let totalAttempts = 0;
  let totalCompletions = 0;
  const perUserLog: Record<string, string> = {};

  await db.transaction(async (tx) => {
    // Idempotent reset: clear only the seeded users' analytics, nothing else.
    await tx.delete(topicViews).where(inArray(topicViews.userId, userIds));
    await tx.delete(testAttempts).where(inArray(testAttempts.userId, userIds));
    await tx.delete(contentProgress).where(inArray(contentProgress.userId, userIds));

    for (const profile of profiles) {
      const subjectsForStandard = contentByStandard.get(profile.standardId);
      if (!subjectsForStandard || subjectsForStandard.length === 0) {
        perUserLog[profile.fullName ?? profile.userId] = 'skipped (no content for standard)';
        continue;
      }
      const showcaseTopicIds = showcaseTopicsByStandard.get(profile.standardId) ?? [];
      const { views, attempts, completions, coverageSummary } = generateForUser(
        profile.userId,
        subjectsForStandard,
        showcaseTopicIds,
        today,
      );
      if (views.length) await tx.insert(topicViews).values(views);
      if (attempts.length) await tx.insert(testAttempts).values(attempts);
      if (completions.length) await tx.insert(contentProgress).values(completions);
      totalViews += views.length;
      totalAttempts += attempts.length;
      totalCompletions += completions.length;
      perUserLog[profile.fullName ?? profile.userId] =
        `${views.length} views, ${attempts.length} attempts, ${completions.length} completions — coverage ${coverageSummary}`;
    }
  });

  logger.info(
    {
      users: profiles.length,
      topicViews: totalViews,
      testAttempts: totalAttempts,
      contentProgress: totalCompletions,
      perUser: perUserLog,
    },
    'Analytics history seeded',
  );
}

try {
  await main();
} catch (error) {
  logger.error({ err: error }, 'Failed to seed analytics history');
  await pool.end();
  process.exit(1);
}

await pool.end();
