import { NotFoundError, ValidationError } from '../errors/app-error.js';
import { studentRepository } from '../repositories/student.repository.js';
import {
  addDaysToKey,
  buildActivityWindowEndingOn,
  computeStreak,
  daysBetweenKeys,
  groupCountsByDate,
  roundPercent,
  shouldRecordView,
  toDateKey,
  zonedDayStartUtc,
} from './analytics.util.js';

interface AnswerInput {
  questionId: string;
  optionId: string;
}

/** How far back the activity heatmap / streak window looks, ending today. */
const ACTIVITY_WINDOW_DAYS = 84;

/**
 * A repeat view of the same topic by the same user inside this window is not
 * persisted as a new row. `POST /topics/:id/view` is called from a content
 * screen and could plausibly fire on every focus/re-render; without a
 * debounce a student idly sitting on one topic would flood `topic_views` and
 * inflate their own activity heatmap for a single sitting. 10 minutes is
 * roughly "still the same viewing session" while still letting a genuine
 * second visit later the same day count as its own engagement.
 */
const VIEW_DEDUPE_WINDOW_MS = 10 * 60 * 1000;

/**
 * Read-only, student-facing access to the learning content plus test submission.
 * All reads go through {@link studentRepository}, which centralises the
 * soft-delete (`deletedAt IS NULL`) filter. Correctness of options is never
 * revealed ahead of submission.
 */
export class StudentService {
  listStandards() {
    return studentRepository.listStandards();
  }

  listSubjects(standardId: string) {
    return studentRepository.listSubjects(standardId);
  }

  listChapters(subjectId: string) {
    return studentRepository.listChapters(subjectId);
  }

  /**
   * Shared by {@link getChapterDetail} and {@link getAdminChapterDetail}: the
   * chapter plus its items, with `hasVideo` already substituted for the raw
   * `videoUrl` (§10.2 of the design spec — the path only needs to know
   * whether to draw the video picture/badge, never the URL itself).
   */
  private async loadChapterContent(chapterId: string) {
    const chapter = await studentRepository.findChapter(chapterId);
    if (!chapter) throw new NotFoundError('Chapter not found');

    const [chapterTopics, chapterTests, chapterPractices] = await Promise.all([
      studentRepository.listTopicsByChapter(chapterId),
      studentRepository.listTestsByChapter(chapterId),
      studentRepository.listPracticesByChapter(chapterId),
    ]);

    const topics = chapterTopics.map(({ videoUrl, ...topic }) => ({ ...topic, hasVideo: videoUrl !== null }));

    return { chapter, topics, tests: chapterTests, practices: chapterPractices };
  }

  /**
   * The chapter plus, per item, whether `userId` has completed it, and the
   * chapter-wide `{ done, total }` count the progress card/path use. A topic
   * or practice is "done" once it has a `content_progress` row; a test is
   * "done" once a `test_attempts` row exists for it (tests are never written
   * to `content_progress` — see `content-progress.ts`).
   */
  async getChapterDetail(userId: string, chapterId: string) {
    const { chapter, topics: chapterTopics, tests: chapterTests, practices: chapterPractices } = await this.loadChapterContent(chapterId);

    const [completedTopicIds, completedPracticeIds, attemptedTestIds] = await Promise.all([
      studentRepository.listCompletedTopicIds(userId, chapterTopics.map((topic) => topic.id)),
      studentRepository.listCompletedPracticeIds(userId, chapterPractices.map((practice) => practice.id)),
      studentRepository.listAttemptedTestIds(userId, chapterTests.map((test) => test.id)),
    ]);
    const completedTopicIdSet = new Set(completedTopicIds);
    const completedPracticeIdSet = new Set(completedPracticeIds);
    const attemptedTestIdSet = new Set(attemptedTestIds);

    const topicsOut = chapterTopics.map((topic) => ({ ...topic, completed: completedTopicIdSet.has(topic.id) }));
    const testsOut = chapterTests.map((test) => ({ ...test, completed: attemptedTestIdSet.has(test.id) }));
    const practicesOut = chapterPractices.map((practice) => ({ ...practice, completed: completedPracticeIdSet.has(practice.id) }));

    const total = topicsOut.length + testsOut.length + practicesOut.length;
    const done =
      topicsOut.filter((topic) => topic.completed).length +
      testsOut.filter((test) => test.completed).length +
      practicesOut.filter((practice) => practice.completed).length;

    return { ...chapter, progress: { done, total }, topics: topicsOut, tests: testsOut, practices: practicesOut };
  }

  /**
   * Admin-preview variant of {@link getChapterDetail}: same content shape,
   * `hasVideo` included, but no `completed`/`progress` — an admin previewing
   * content isn't a student, so there is no completion to report.
   */
  async getAdminChapterDetail(chapterId: string) {
    const { chapter, topics, tests, practices } = await this.loadChapterContent(chapterId);
    return { ...chapter, topics, tests, practices };
  }

  async getTopicDetail(topicId: string) {
    const topic = await studentRepository.findTopic(topicId);
    if (!topic) throw new NotFoundError('Topic not found');

    const [images, topicActivities, steps] = await Promise.all([
      studentRepository.listImagesByTopic(topicId),
      studentRepository.listActivitiesByTopic(topicId),
      studentRepository.listStepsByTopic(topicId),
    ]);

    // Items come back flat and are grouped here, so one query serves every step
    // instead of one query per step. `stepId` is the grouping key and is dropped
    // from the reply — the item is already nested under its step.
    const items = await studentRepository.listItemsBySteps(steps.map((step) => step.id));
    const byStep = new Map<string, Omit<(typeof items)[number], 'stepId'>[]>();
    for (const { stepId, ...item } of items) {
      const bucket = byStep.get(stepId);
      if (bucket) bucket.push(item);
      else byStep.set(stepId, [item]);
    }

    return {
      ...topic,
      images,
      activities: topicActivities,
      steps: steps.map((step) => ({ ...step, items: byStep.get(step.id) ?? [] })),
    };
  }

  async getTestDetail(testId: string) {
    const test = await studentRepository.findTest(testId);
    if (!test) throw new NotFoundError('Test not found');

    const testQuestions = await studentRepository.listQuestionsByTest(testId);

    const questionIds = testQuestions.map((q) => q.id);
    const allOptions = await studentRepository.listPublicOptionsByQuestions(questionIds);

    const optionsByQuestion = new Map<string, { id: string; optionText: string }[]>();
    for (const option of allOptions) {
      const list = optionsByQuestion.get(option.questionId) ?? [];
      list.push({ id: option.id, optionText: option.optionText });
      optionsByQuestion.set(option.questionId, list);
    }

    return {
      ...test,
      // Correctness is intentionally omitted; it is only revealed on submission.
      questions: testQuestions.map((q) => ({ ...q, options: optionsByQuestion.get(q.id) ?? [] })),
    };
  }

  /**
   * Admin variant of {@link getTestDetail}: keeps each question's explanation
   * and each option's correctness, which the admin editor needs but the student
   * view must never reveal ahead of submission.
   */
  async getAdminTestDetail(testId: string) {
    const test = await studentRepository.findTest(testId);
    if (!test) throw new NotFoundError('Test not found');

    const testQuestions = await studentRepository.listQuestionsWithExplanationByTest(testId);
    const questionIds = testQuestions.map((q) => q.id);
    const allOptions = await studentRepository.listScoringOptionsByQuestions(questionIds);

    const optionsByQuestion = new Map<string, { id: string; optionText: string; isCorrect: boolean }[]>();
    for (const option of allOptions) {
      const list = optionsByQuestion.get(option.questionId) ?? [];
      list.push({ id: option.id, optionText: option.optionText, isCorrect: option.isCorrect });
      optionsByQuestion.set(option.questionId, list);
    }

    return {
      ...test,
      questions: testQuestions.map((q) => ({ ...q, options: optionsByQuestion.get(q.id) ?? [] })),
    };
  }

  async submitTest(userId: string, testId: string, answers: AnswerInput[]) {
    const test = await studentRepository.findTest(testId);
    if (!test) throw new NotFoundError('Test not found');

    const testQuestions = await studentRepository.listQuestionsWithExplanationByTest(testId);

    const questionIds = testQuestions.map((q) => q.id);
    const questionIdSet = new Set(questionIds);
    const allOptions = await studentRepository.listScoringOptionsByQuestions(questionIds);

    // The valid (question -> its option ids) map, plus the set of correct option
    // ids per question. A question may, in bad data, have zero or several correct
    // options; scoring below tolerates both instead of assuming exactly one.
    const optionIdsByQuestion = new Map<string, Set<string>>();
    const correctOptionIdsByQuestion = new Map<string, string[]>();
    for (const option of allOptions) {
      const ids = optionIdsByQuestion.get(option.questionId) ?? new Set<string>();
      ids.add(option.id);
      optionIdsByQuestion.set(option.questionId, ids);

      if (option.isCorrect) {
        const correct = correctOptionIdsByQuestion.get(option.questionId) ?? [];
        correct.push(option.id);
        correctOptionIdsByQuestion.set(option.questionId, correct);
      }
    }

    // Validate every submitted answer references a question in this test and an
    // option that belongs to that question, before scoring.
    const selectedOptionByQuestion = new Map<string, string>();
    for (const answer of answers) {
      if (!questionIdSet.has(answer.questionId)) {
        throw new ValidationError('Answer references a question that is not part of this test', [
          { questionId: answer.questionId },
        ]);
      }
      const validOptionIds = optionIdsByQuestion.get(answer.questionId);
      if (!validOptionIds || !validOptionIds.has(answer.optionId)) {
        throw new ValidationError('Answer references an option that does not belong to its question', [
          { questionId: answer.questionId, optionId: answer.optionId },
        ]);
      }
      selectedOptionByQuestion.set(answer.questionId, answer.optionId);
    }

    // Every question must be answered. Scoring is out of the full question
    // count, and the attempt is written to an append-only log that feeds score
    // history and subject accuracy — so accepting a short payload (a client
    // retry that drops answers, a truncated request) would permanently record
    // the unanswered questions as attempted-and-wrong with no way to undo it.
    // Comparing map size rather than `answers.length` also rejects a payload
    // that pads its length with duplicate `questionId`s.
    if (selectedOptionByQuestion.size !== testQuestions.length) {
      throw new ValidationError('Every question in this test must be answered', [
        { answered: selectedOptionByQuestion.size, required: testQuestions.length },
      ]);
    }

    let score = 0;
    const results = testQuestions.map((q) => {
      const selectedOptionId = selectedOptionByQuestion.get(q.id) ?? null;
      const correctOptionIds = correctOptionIdsByQuestion.get(q.id) ?? [];
      // Canonical correct option for the response (first, if any). Robust to a
      // question having no correct option (null) or several (first wins).
      const correctOptionId = correctOptionIds[0] ?? null;
      const isCorrect = selectedOptionId !== null && correctOptionIds.includes(selectedOptionId);
      if (isCorrect) score += 1;
      return { questionId: q.id, question: q.question, selectedOptionId, correctOptionId, isCorrect, explanation: q.explanation };
    });

    // Persisted so /analytics can derive score history and subject accuracy.
    // Fire-and-forget-free: awaited, but never changes the response shape below.
    await studentRepository.createTestAttempt(userId, testId, score, testQuestions.length, new Date());

    return { testId, score, total: testQuestions.length, results };
  }

  async getPracticeDetail(practiceId: string) {
    const practice = await studentRepository.findPractice(practiceId);
    if (!practice) throw new NotFoundError('Practice not found');
    return practice;
  }

  /**
   * The signed-in user's profile, plus where they are in onboarding.
   *
   * `isAdmin` short-circuits the parent half of onboarding. An admin signing
   * into the students app is a real case — checking how content looks to a
   * child — and they have no parent to email an OTP to, so the parent and OTP
   * steps can never complete for them. They still need a standard, because the
   * app browses content by standard, so an admin without one is "incomplete"
   * and the client sends them to the standard picker.
   */
  async getMe(userId: string, isAdmin = false) {
    const me = await studentRepository.findMe(userId);
    if (!me) throw new NotFoundError('User not found');

    const parent = me.parentUserId
      ? {
          name: me.parentName,
          relationship: me.parentRelationship,
          email: me.parentEmail,
          mobile: me.parentMobile,
          altContact: me.parentAltContact,
          verified: Boolean(me.parentVerifiedAt),
        }
      : null;

    let nextStep: 'student' | 'parent' | 'otp' | 'complete';
    if (isAdmin) nextStep = me.standardId ? 'complete' : 'student';
    else if (!me.standardId) nextStep = 'student';
    else if (!parent) nextStep = 'parent';
    else if (!parent.verified) nextStep = 'otp';
    else nextStep = 'complete';

    return {
      id: me.id,
      name: me.name,
      email: me.email,
      image: me.image,
      emailVerified: me.emailVerified,
      createdAt: me.createdAt,
      standardId: me.standardId,
      standardName: me.standardName,
      standardOrder: me.standardOrder,
      fullName: me.fullName,
      dob: me.dob,
      gender: me.gender,
      schoolName: me.schoolName,
      section: me.section,
      rollNumber: me.rollNumber,
      parent,
      isAdmin,
      onboarding: { nextStep, complete: nextStep === 'complete' },
    };
  }

  /**
   * Sets (or changes) the authenticated student's chosen standard. Used during
   * post-signup onboarding and whenever a student switches standard. Validates
   * that the standard exists and is not soft-deleted before persisting.
   */
  async setMyStandard(userId: string, standardId: string) {
    const standard = await studentRepository.findStandard(standardId);
    if (!standard) throw new NotFoundError('Standard not found');

    await studentRepository.upsertMyStandard(userId, standardId);

    return { standardId, standard };
  }

  /**
   * Records a topic view, subject to the dedupe window above. Validates the
   * topic exists and is not soft-deleted before writing. Always resolves to
   * `{ recorded: true }` — the client only cares that the visit was
   * acknowledged; the dedupe decision is an internal write-amplification
   * guard, not something the caller needs to react to.
   */
  async recordTopicView(userId: string, topicId: string): Promise<{ recorded: true }> {
    const topic = await studentRepository.findTopic(topicId);
    if (!topic) throw new NotFoundError('Topic not found');

    const now = new Date();
    const lastView = await studentRepository.findLatestTopicView(userId, topicId);
    if (shouldRecordView(lastView?.viewedAt, now, VIEW_DEDUPE_WINDOW_MS)) {
      await studentRepository.recordTopicView(userId, topicId, now);
    }

    return { recorded: true };
  }

  /**
   * Marks a topic done for `userId`. Idempotent: completing the same topic
   * twice writes one row (`onConflictDoNothing` in the repository).
   */
  async completeTopic(userId: string, topicId: string): Promise<{ completed: true }> {
    const topic = await studentRepository.findTopic(topicId);
    if (!topic) throw new NotFoundError('Topic not found');

    await studentRepository.completeTopic(userId, topicId);
    return { completed: true };
  }

  /** Marks a practice done for `userId`. Idempotent, same as {@link completeTopic}. */
  async completePractice(userId: string, practiceId: string): Promise<{ completed: true }> {
    const practice = await studentRepository.findPractice(practiceId);
    if (!practice) throw new NotFoundError('Practice not found');

    await studentRepository.completePractice(userId, practiceId);
    return { completed: true };
  }

  /**
   * The single most recently viewed (still-live) topic, plus how far the
   * student has progressed through its subject. `null` when the student has
   * never viewed a topic.
   */
  async getOngoingProgress(userId: string) {
    const latest = await studentRepository.findLatestActiveTopicView(userId);
    if (!latest) return null;

    const [subjectViewedTopics, subjectTotalTopics] = await Promise.all([
      studentRepository.countViewedTopicsInSubject(userId, latest.subjectId),
      studentRepository.countTopicsInSubject(latest.subjectId),
    ]);

    return {
      topicId: latest.topicId,
      topicTitle: latest.topicTitle,
      chapterId: latest.chapterId,
      chapterTitle: latest.chapterTitle,
      subjectId: latest.subjectId,
      subjectName: latest.subjectName,
      viewedAt: latest.viewedAt.toISOString(),
      subjectViewedTopics,
      subjectTotalTopics,
      subjectPercent: roundPercent(subjectViewedTopics, subjectTotalTopics),
    };
  }

  /**
   * Score history, subject accuracy, the activity heatmap, study streak, and
   * per-subject topic coverage for the authenticated student. See
   * `analytics.util.ts` for the pure math (percent rounding, the contiguous
   * activity window, streak counting).
   */
  async getAnalytics(userId: string) {
    const now = new Date();
    // The timezone decides which calendar day "now" is, so it has to be
    // resolved before the activity window can be built — hence one round trip
    // before the parallel batch rather than inside it.
    const { standardId, timeZone } = await studentRepository.findMyAnalyticsProfile(userId);

    const todayKey = toDateKey(now, timeZone);
    const windowStartKey = addDaysToKey(todayKey, -(ACTIVITY_WINDOW_DAYS - 1));
    const windowStart = zonedDayStartUtc(windowStartKey, timeZone);

    const [scoreRows, accuracyRows, viewTimestamps, studyDays] = await Promise.all([
      standardId ? studentRepository.listScoresForUser(userId, standardId) : [],
      standardId ? studentRepository.listSubjectAccuracyForUser(userId, standardId) : [],
      studentRepository.listViewTimestampsSince(userId, windowStart),
      studentRepository.listStudyDaysForUser(userId, timeZone),
    ]);

    const scores = scoreRows.map((row) => ({
      testId: row.testId,
      title: row.title,
      score: row.score,
      total: row.total,
      percent: roundPercent(row.score, row.total),
      submittedAt: row.submittedAt.toISOString(),
    }));

    const subjectAccuracy = accuracyRows.map((row) => ({
      subjectId: row.subjectId,
      subjectName: row.subjectName,
      correct: row.correct,
      attempted: row.attempted,
      percent: roundPercent(row.correct, row.attempted),
    }));

    const countsByDate = groupCountsByDate(viewTimestamps, timeZone);
    const activity = buildActivityWindowEndingOn(countsByDate, todayKey, ACTIVITY_WINDOW_DAYS);

    // The streak spans the student's whole history, not the heatmap window:
    // `studyDays` is one entry per day ever studied, so expanding it into a
    // contiguous run from their first study day to today lets the same
    // `computeStreak` report an uncapped current streak and a genuinely
    // all-time longest.
    const streak =
      studyDays.length === 0
        ? { current: 0, longest: 0 }
        : computeStreak(
            buildActivityWindowEndingOn(
              new Map(studyDays.map((day) => [day, 1])),
              todayKey,
              // Guard against a first study day in the future (clock skew on a
              // client-supplied timestamp would otherwise produce a 0-length run).
              Math.max(1, daysBetweenKeys(studyDays[0], todayKey) + 1),
            ),
          );

    let coverage: {
      subjectId: string;
      subjectName: string;
      viewedTopics: number;
      totalTopics: number;
      percent: number;
    }[] = [];

    if (standardId) {
      const [subjectList, totalsBySubject, viewedBySubject] = await Promise.all([
        studentRepository.listSubjects(standardId),
        studentRepository.countTopicsBySubjectForStandard(standardId),
        studentRepository.countViewedTopicsBySubjectForStandard(userId, standardId),
      ]);

      const totalMap = new Map(totalsBySubject.map((row) => [row.subjectId, row.total]));
      const viewedMap = new Map(viewedBySubject.map((row) => [row.subjectId, row.viewed]));

      // Iterate `subjectList` (every subject in the standard), not the count
      // queries — that's what guarantees a subject with zero views/topics
      // still appears, at 0%, instead of being silently dropped.
      coverage = subjectList.map((subject) => {
        const totalTopics = totalMap.get(subject.id) ?? 0;
        const viewedTopics = viewedMap.get(subject.id) ?? 0;
        return {
          subjectId: subject.id,
          subjectName: subject.name,
          viewedTopics,
          totalTopics,
          percent: roundPercent(viewedTopics, totalTopics),
        };
      });
    }

    return { scores, subjectAccuracy, activity, streak, coverage };
  }
}

export const studentService = new StudentService();
