import { and, asc, count, countDistinct, desc, eq, gte, inArray, isNull, sql, sum } from 'drizzle-orm';
import { v7 as uuidv7 } from 'uuid';

import { db } from '../db/index.js';
import { activities, chapters, contentProgress, lessonStepItems, lessonSteps, options, parentDetails, practices, questions, standards, studentProfiles, subjects, testAttempts, tests, topicImages, topics, topicViews, user } from '../db/schema/index.js';

/**
 * Read-only data access for the student-facing content tree. Every query here
 * filters soft-deleted rows (`deletedAt IS NULL`) so that the soft-delete rule
 * lives in one place instead of being re-implemented in the service layer.
 */
export const studentRepository = {
  listStandards() {
    return db
      .select({ id: standards.id, name: standards.name, order: standards.order })
      .from(standards)
      .where(isNull(standards.deletedAt))
      .orderBy(asc(standards.order));
  },

  listSubjects(standardId: string) {
    return db
      .select({ id: subjects.id, name: subjects.name, order: subjects.order, standardId: subjects.standardId })
      .from(subjects)
      .where(and(eq(subjects.standardId, standardId), isNull(subjects.deletedAt)))
      .orderBy(asc(subjects.order));
  },

  listChapters(subjectId: string) {
    return db
      .select({ id: chapters.id, title: chapters.title, description: chapters.description, order: chapters.order })
      .from(chapters)
      .where(and(eq(chapters.subjectId, subjectId), isNull(chapters.deletedAt)))
      .orderBy(asc(chapters.order));
  },

  async findChapter(chapterId: string) {
    const [chapter] = await db
      .select({ id: chapters.id, subjectId: chapters.subjectId, title: chapters.title, description: chapters.description, order: chapters.order })
      .from(chapters)
      .where(and(eq(chapters.id, chapterId), isNull(chapters.deletedAt)))
      .limit(1);
    return chapter;
  },

  /**
   * `videoUrl` is selected (not just a derived boolean) because the chapter
   * query already reads the topic row for free — the service turns it into
   * `hasVideo` and drops the raw URL before the response leaves the server.
   */
  listTopicsByChapter(chapterId: string) {
    return db
      .select({ id: topics.id, title: topics.title, order: topics.order, estimatedDuration: topics.estimatedDuration, videoUrl: topics.videoUrl })
      .from(topics)
      .where(and(eq(topics.chapterId, chapterId), isNull(topics.deletedAt)))
      .orderBy(asc(topics.order));
  },

  listTestsByChapter(chapterId: string) {
    return db
      .select({ id: tests.id, title: tests.title })
      .from(tests)
      .where(and(eq(tests.chapterId, chapterId), isNull(tests.deletedAt)))
      .orderBy(asc(tests.createdAt));
  },

  listPracticesByChapter(chapterId: string) {
    return db
      .select({ id: practices.id, title: practices.title })
      .from(practices)
      .where(and(eq(practices.chapterId, chapterId), isNull(practices.deletedAt)))
      .orderBy(asc(practices.createdAt));
  },

  async findTopic(topicId: string) {
    const [topic] = await db
      .select({ id: topics.id, chapterId: topics.chapterId, title: topics.title, explanation: topics.explanation, videoUrl: topics.videoUrl, videoPublicId: topics.videoPublicId, estimatedDuration: topics.estimatedDuration, order: topics.order })
      .from(topics)
      .where(and(eq(topics.id, topicId), isNull(topics.deletedAt)))
      .limit(1);
    return topic;
  },

  listImagesByTopic(topicId: string) {
    return db
      .select({ id: topicImages.id, imageUrl: topicImages.imageUrl, publicId: topicImages.publicId, caption: topicImages.caption, displayOrder: topicImages.displayOrder })
      .from(topicImages)
      .where(and(eq(topicImages.topicId, topicId), isNull(topicImages.deletedAt)))
      .orderBy(asc(topicImages.displayOrder));
  },

  listActivitiesByTopic(topicId: string) {
    return db
      .select({ id: activities.id, text: activities.text, order: activities.order })
      .from(activities)
      .where(and(eq(activities.topicId, topicId), isNull(activities.deletedAt)))
      .orderBy(asc(activities.order));
  },

  listStepsByTopic(topicId: string) {
    return db
      .select({
        id: lessonSteps.id,
        kind: lessonSteps.kind,
        promptEn: lessonSteps.promptEn,
        promptMr: lessonSteps.promptMr,
        hintEn: lessonSteps.hintEn,
        hintMr: lessonSteps.hintMr,
        answerEn: lessonSteps.answerEn,
        answerMr: lessonSteps.answerMr,
        glyph: lessonSteps.glyph,
        imageUrl: lessonSteps.imageUrl,
        order: lessonSteps.order,
      })
      .from(lessonSteps)
      .where(and(eq(lessonSteps.topicId, topicId), isNull(lessonSteps.deletedAt)))
      .orderBy(asc(lessonSteps.order));
  },

  /**
   * Every item under the given steps, in one query rather than one per step.
   *
   * `isCorrect` IS sent to the student, unlike the test endpoint. A lesson quiz
   * stores nothing and must reward the touch in the same frame; a round trip per
   * tap would make the confetti late and fail on a classroom connection. Spec §7.2.
   */
  listItemsBySteps(stepIds: string[]) {
    if (stepIds.length === 0) return Promise.resolve([]);
    return db
      .select({
        id: lessonStepItems.id,
        stepId: lessonStepItems.stepId,
        glyph: lessonStepItems.glyph,
        imageUrl: lessonStepItems.imageUrl,
        labelEn: lessonStepItems.labelEn,
        labelMr: lessonStepItems.labelMr,
        groupIndex: lessonStepItems.groupIndex,
        isCorrect: lessonStepItems.isCorrect,
        order: lessonStepItems.order,
      })
      .from(lessonStepItems)
      .where(and(inArray(lessonStepItems.stepId, stepIds), isNull(lessonStepItems.deletedAt)))
      .orderBy(asc(lessonStepItems.order));
  },

  async findTest(testId: string) {
    const [test] = await db
      .select({ id: tests.id, title: tests.title, chapterId: tests.chapterId })
      .from(tests)
      .where(and(eq(tests.id, testId), isNull(tests.deletedAt)))
      .limit(1);
    return test;
  },

  listQuestionsByTest(testId: string) {
    return db
      .select({ id: questions.id, question: questions.question })
      .from(questions)
      .where(and(eq(questions.testId, testId), isNull(questions.deletedAt)))
      .orderBy(asc(questions.createdAt));
  },

  /** Question rows with explanation, used by scoring on submit. */
  listQuestionsWithExplanationByTest(testId: string) {
    return db
      .select({ id: questions.id, question: questions.question, explanation: questions.explanation })
      .from(questions)
      .where(and(eq(questions.testId, testId), isNull(questions.deletedAt)))
      .orderBy(asc(questions.createdAt));
  },

  /** Public options (no `isCorrect`) for the given questions, ordered by creation. */
  listPublicOptionsByQuestions(questionIds: string[]) {
    if (questionIds.length === 0) return Promise.resolve([]);
    return db
      .select({ id: options.id, optionText: options.optionText, questionId: options.questionId })
      .from(options)
      .where(and(inArray(options.questionId, questionIds), isNull(options.deletedAt)))
      .orderBy(asc(options.createdAt));
  },

  /** Options including correctness, used only server-side during scoring. */
  listScoringOptionsByQuestions(questionIds: string[]) {
    if (questionIds.length === 0) return Promise.resolve([]);
    return db
      .select({ id: options.id, questionId: options.questionId, optionText: options.optionText, isCorrect: options.isCorrect })
      .from(options)
      .where(and(inArray(options.questionId, questionIds), isNull(options.deletedAt)));
  },

  async findPractice(practiceId: string) {
    const [practice] = await db
      .select({ id: practices.id, chapterId: practices.chapterId, title: practices.title, instructions: practices.instructions })
      .from(practices)
      .where(and(eq(practices.id, practiceId), isNull(practices.deletedAt)))
      .limit(1);
    return practice;
  },

  async findMe(userId: string) {
    const [me] = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
        standardId: studentProfiles.standardId,
        standardName: standards.name,
        standardOrder: standards.order,
        fullName: studentProfiles.fullName,
        dob: studentProfiles.dob,
        gender: studentProfiles.gender,
        schoolName: studentProfiles.schoolName,
        section: studentProfiles.section,
        rollNumber: studentProfiles.rollNumber,
        parentUserId: parentDetails.userId,
        parentName: parentDetails.name,
        parentRelationship: parentDetails.relationship,
        parentEmail: parentDetails.email,
        parentMobile: parentDetails.mobile,
        parentAltContact: parentDetails.altContact,
        parentVerifiedAt: parentDetails.verifiedAt,
      })
      .from(user)
      .leftJoin(studentProfiles, eq(studentProfiles.userId, user.id))
      .leftJoin(standards, and(eq(standards.id, studentProfiles.standardId), isNull(standards.deletedAt)))
      .leftJoin(parentDetails, eq(parentDetails.userId, user.id))
      .where(eq(user.id, userId))
      .limit(1);
    return me;
  },

  async findStandard(standardId: string) {
    const [standard] = await db
      .select({ id: standards.id, name: standards.name, order: standards.order })
      .from(standards)
      .where(and(eq(standards.id, standardId), isNull(standards.deletedAt)))
      .limit(1);
    return standard;
  },

  async upsertMyStandard(userId: string, standardId: string) {
    await db
      .insert(studentProfiles)
      .values({ userId, standardId })
      .onConflictDoUpdate({
        target: studentProfiles.userId,
        set: { standardId, updatedAt: new Date() },
      });
  },

  async upsertProfileDetails(
    userId: string,
    data: {
      standardId: string;
      fullName: string;
      dob?: string | null;
      gender?: string | null;
      schoolName?: string | null;
      section?: string | null;
      rollNumber?: string | null;
    },
  ): Promise<void> {
    await db
      .insert(studentProfiles)
      .values({
        userId,
        standardId: data.standardId,
        fullName: data.fullName,
        dob: data.dob ?? null,
        gender: data.gender ?? null,
        schoolName: data.schoolName ?? null,
        section: data.section ?? null,
        rollNumber: data.rollNumber ?? null,
      })
      .onConflictDoUpdate({
        target: studentProfiles.userId,
        set: {
          standardId: data.standardId,
          fullName: data.fullName,
          dob: data.dob ?? null,
          gender: data.gender ?? null,
          schoolName: data.schoolName ?? null,
          section: data.section ?? null,
          rollNumber: data.rollNumber ?? null,
          updatedAt: sql`now()`,
        },
      });
  },

  // --- Progress / analytics ---------------------------------------------

  /** Most recent view of `topicId` by `userId`, if any (used for the write-time dedupe check). */
  async findLatestTopicView(userId: string, topicId: string) {
    const [row] = await db
      .select({ viewedAt: topicViews.viewedAt })
      .from(topicViews)
      .where(and(eq(topicViews.userId, userId), eq(topicViews.topicId, topicId)))
      .orderBy(desc(topicViews.viewedAt))
      .limit(1);
    return row;
  },

  async recordTopicView(userId: string, topicId: string, viewedAt: Date): Promise<void> {
    await db.insert(topicViews).values({ id: uuidv7(), userId, topicId, viewedAt });
  },

  async createTestAttempt(userId: string, testId: string, score: number, total: number, submittedAt: Date): Promise<void> {
    await db.insert(testAttempts).values({ id: uuidv7(), userId, testId, score, total, submittedAt });
  },

  // --- Completion (content_progress) --------------------------------------

  /** Of `topicIds`, the ones `userId` has completed. Ids not in `content_progress` are simply absent. */
  async listCompletedTopicIds(userId: string, topicIds: string[]): Promise<string[]> {
    if (topicIds.length === 0) return [];
    const rows = await db
      .select({ topicId: contentProgress.topicId })
      .from(contentProgress)
      .where(and(eq(contentProgress.userId, userId), inArray(contentProgress.topicId, topicIds)));
    // `inArray` never matches NULL, so every `topicId` here is non-null.
    return rows.map((row) => row.topicId).filter((id): id is string => id !== null);
  },

  /** Of `practiceIds`, the ones `userId` has completed. Same shape as {@link listCompletedTopicIds}. */
  async listCompletedPracticeIds(userId: string, practiceIds: string[]): Promise<string[]> {
    if (practiceIds.length === 0) return [];
    const rows = await db
      .select({ practiceId: contentProgress.practiceId })
      .from(contentProgress)
      .where(and(eq(contentProgress.userId, userId), inArray(contentProgress.practiceId, practiceIds)));
    return rows.map((row) => row.practiceId).filter((id): id is string => id !== null);
  },

  /**
   * Of `testIds`, the ones `userId` has completed. A test's completion comes
   * from `test_attempts` (an attempt exists), not `content_progress` — see
   * `content-progress.ts` for why a test row is never written there.
   */
  async listAttemptedTestIds(userId: string, testIds: string[]): Promise<string[]> {
    if (testIds.length === 0) return [];
    const rows = await db
      .selectDistinct({ testId: testAttempts.testId })
      .from(testAttempts)
      .where(and(eq(testAttempts.userId, userId), inArray(testAttempts.testId, testIds)));
    return rows.map((row) => row.testId);
  },

  /** Idempotent: a repeat completion of the same topic writes nothing. */
  async completeTopic(userId: string, topicId: string): Promise<void> {
    await db
      .insert(contentProgress)
      .values({ id: uuidv7(), userId, topicId })
      .onConflictDoNothing({ target: [contentProgress.userId, contentProgress.topicId] });
  },

  /** Idempotent: a repeat completion of the same practice writes nothing. */
  async completePractice(userId: string, practiceId: string): Promise<void> {
    await db
      .insert(contentProgress)
      .values({ id: uuidv7(), userId, practiceId })
      .onConflictDoNothing({ target: [contentProgress.userId, contentProgress.practiceId] });
  },

  /**
   * The most recent view whose topic/chapter/subject are all still live. Inner
   * joins (each filtered on `deletedAt IS NULL`) mean a view of since-deleted
   * content is simply excluded from the result, so the query naturally falls
   * through to the next most recent still-valid view instead of surfacing
   * dangling content.
   */
  async findLatestActiveTopicView(userId: string) {
    const [row] = await db
      .select({
        topicId: topics.id,
        topicTitle: topics.title,
        chapterId: chapters.id,
        chapterTitle: chapters.title,
        subjectId: subjects.id,
        subjectName: subjects.name,
        viewedAt: topicViews.viewedAt,
      })
      .from(topicViews)
      .innerJoin(topics, and(eq(topics.id, topicViews.topicId), isNull(topics.deletedAt)))
      .innerJoin(chapters, and(eq(chapters.id, topics.chapterId), isNull(chapters.deletedAt)))
      .innerJoin(subjects, and(eq(subjects.id, chapters.subjectId), isNull(subjects.deletedAt)))
      .where(eq(topicViews.userId, userId))
      .orderBy(desc(topicViews.viewedAt))
      .limit(1);
    return row;
  },

  /** Distinct non-deleted topics of `subjectId` the user has ever viewed. */
  async countViewedTopicsInSubject(userId: string, subjectId: string): Promise<number> {
    const [row] = await db
      .select({ value: countDistinct(topicViews.topicId) })
      .from(topicViews)
      .innerJoin(topics, and(eq(topics.id, topicViews.topicId), isNull(topics.deletedAt)))
      .innerJoin(chapters, and(eq(chapters.id, topics.chapterId), isNull(chapters.deletedAt)))
      .where(and(eq(topicViews.userId, userId), eq(chapters.subjectId, subjectId)));
    return row?.value ?? 0;
  },

  /** Total non-deleted topics (under non-deleted chapters) in `subjectId`. */
  async countTopicsInSubject(subjectId: string): Promise<number> {
    const [row] = await db
      .select({ value: count() })
      .from(topics)
      .innerJoin(chapters, and(eq(chapters.id, topics.chapterId), isNull(chapters.deletedAt)))
      .where(and(eq(chapters.subjectId, subjectId), isNull(topics.deletedAt)));
    return row?.value ?? 0;
  },

  /**
   * This user's test attempts for `standardId`, oldest first, joined to the
   * (still-live) test title.
   *
   * Scoped to one standard because coverage is: a student who switches
   * standard would otherwise get a score history for subjects that have no
   * matching coverage meter, and coverage meters for subjects with no history
   * — two unrelated datasets on one screen.
   */
  listScoresForUser(userId: string, standardId: string) {
    return db
      .select({
        testId: testAttempts.testId,
        title: tests.title,
        score: testAttempts.score,
        total: testAttempts.total,
        submittedAt: testAttempts.submittedAt,
      })
      .from(testAttempts)
      .innerJoin(tests, and(eq(tests.id, testAttempts.testId), isNull(tests.deletedAt)))
      .innerJoin(chapters, and(eq(chapters.id, tests.chapterId), isNull(chapters.deletedAt)))
      .innerJoin(subjects, and(eq(subjects.id, chapters.subjectId), isNull(subjects.deletedAt)))
      .where(and(eq(testAttempts.userId, userId), eq(subjects.standardId, standardId)))
      .orderBy(asc(testAttempts.submittedAt));
  },

  /**
   * Attempts aggregated by subject (test -> chapter -> subject), still-live
   * content only, scoped to `standardId` for the same reason as
   * {@link listScoresForUser}.
   */
  async listSubjectAccuracyForUser(userId: string, standardId: string): Promise<{ subjectId: string; subjectName: string; correct: number; attempted: number }[]> {
    const rows = await db
      .select({
        subjectId: subjects.id,
        subjectName: subjects.name,
        correct: sum(testAttempts.score),
        attempted: sum(testAttempts.total),
      })
      .from(testAttempts)
      .innerJoin(tests, and(eq(tests.id, testAttempts.testId), isNull(tests.deletedAt)))
      .innerJoin(chapters, and(eq(chapters.id, tests.chapterId), isNull(chapters.deletedAt)))
      .innerJoin(subjects, and(eq(subjects.id, chapters.subjectId), isNull(subjects.deletedAt)))
      .where(and(eq(testAttempts.userId, userId), eq(subjects.standardId, standardId)))
      .groupBy(subjects.id, subjects.name);
    // `sum()` comes back as `string | null` (Postgres numeric); attempts always
    // exist here (the row wouldn't exist otherwise), so null only happens if a
    // driver quirk returns it — treat that as 0 rather than propagate NaN.
    return rows.map((row) => ({
      subjectId: row.subjectId,
      subjectName: row.subjectName,
      correct: Number(row.correct ?? 0),
      attempted: Number(row.attempted ?? 0),
    }));
  },

  /** Raw view timestamps for `userId` on/after `since`, for activity-heatmap bucketing. */
  async listViewTimestampsSince(userId: string, since: Date): Promise<Date[]> {
    const rows = await db
      .select({ viewedAt: topicViews.viewedAt })
      .from(topicViews)
      .where(and(eq(topicViews.userId, userId), gte(topicViews.viewedAt, since)));
    return rows.map((row) => row.viewedAt);
  },

  /**
   * Every distinct `YYYY-MM-DD` (in `timeZone`) on which `userId` studied,
   * ascending, over their whole history.
   *
   * The streak is an all-time figure, so it cannot be derived from the 84-day
   * heatmap window — that would cap a long streak at 84 and erase any past
   * streak older than the window. Bucketing to a date in SQL keeps this at one
   * row per study *day* rather than one per view, so it stays small even for a
   * student with years of history.
   */
  async listStudyDaysForUser(userId: string, timeZone: string): Promise<string[]> {
    const rows = await db
      .selectDistinct({
        day: sql<string>`to_char((${topicViews.viewedAt} AT TIME ZONE ${timeZone})::date, 'YYYY-MM-DD')`,
      })
      .from(topicViews)
      .where(eq(topicViews.userId, userId));
    // `YYYY-MM-DD` sorts lexicographically, so this is a calendar sort.
    return rows.map((row) => row.day).sort();
  },

  /**
   * The two profile fields every analytics query needs: which standard's
   * content to report on, and which calendar the student's days are measured
   * against. Fetched together because the timezone has to be known *before*
   * the activity window can be computed.
   */
  async findMyAnalyticsProfile(userId: string): Promise<{ standardId?: string; timeZone: string }> {
    const [row] = await db
      .select({ standardId: studentProfiles.standardId, timezone: studentProfiles.timezone })
      .from(studentProfiles)
      .where(eq(studentProfiles.userId, userId))
      .limit(1);
    return { standardId: row?.standardId, timeZone: row?.timezone ?? 'Asia/Kolkata' };
  },

  /**
   * Total non-deleted topics per subject of `standardId`, for EVERY subject
   * (including ones with zero chapters/topics) — the left joins mean a subject
   * with nothing under it still produces a row with `total: 0` rather than
   * being dropped, which is what lets coverage list untouched subjects at 0%.
   */
  async countTopicsBySubjectForStandard(standardId: string): Promise<{ subjectId: string; total: number }[]> {
    return db
      .select({ subjectId: subjects.id, total: count(topics.id) })
      .from(subjects)
      .leftJoin(chapters, and(eq(chapters.subjectId, subjects.id), isNull(chapters.deletedAt)))
      .leftJoin(topics, and(eq(topics.chapterId, chapters.id), isNull(topics.deletedAt)))
      .where(and(eq(subjects.standardId, standardId), isNull(subjects.deletedAt)))
      .groupBy(subjects.id);
  },

  /** Distinct viewed topics per subject of `standardId` for this user (subjects with 0 views are simply absent — the caller defaults them to 0). */
  async countViewedTopicsBySubjectForStandard(userId: string, standardId: string): Promise<{ subjectId: string; viewed: number }[]> {
    return db
      .select({ subjectId: subjects.id, viewed: countDistinct(topicViews.topicId) })
      .from(subjects)
      .innerJoin(chapters, and(eq(chapters.subjectId, subjects.id), isNull(chapters.deletedAt)))
      .innerJoin(topics, and(eq(topics.chapterId, chapters.id), isNull(topics.deletedAt)))
      .innerJoin(topicViews, and(eq(topicViews.topicId, topics.id), eq(topicViews.userId, userId)))
      .where(and(eq(subjects.standardId, standardId), isNull(subjects.deletedAt)))
      .groupBy(subjects.id);
  },
};
