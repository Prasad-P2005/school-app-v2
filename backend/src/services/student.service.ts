import { and, asc, eq, inArray, isNull } from 'drizzle-orm';

import { db } from '../db/index.js';
import { chapters, options, practices, questions, standards, studentProfiles, subjects, tests, topicImages, topics, user } from '../db/schema/index.js';
import { NotFoundError } from '../errors/app-error.js';

interface AnswerInput {
  questionId: string;
  optionId: string;
}

/**
 * Read-only, student-facing access to the learning content plus test submission.
 * Never exposes soft-deleted records and never reveals answer correctness ahead
 * of submission.
 */
export class StudentService {
  async listStandards() {
    return db.select({ id: standards.id, name: standards.name, order: standards.order }).from(standards).where(isNull(standards.deletedAt)).orderBy(asc(standards.order));
  }

  async listSubjects(standardId: string) {
    return db
      .select({ id: subjects.id, name: subjects.name, order: subjects.order, standardId: subjects.standardId })
      .from(subjects)
      .where(and(eq(subjects.standardId, standardId), isNull(subjects.deletedAt)))
      .orderBy(asc(subjects.order));
  }

  async listChapters(subjectId: string) {
    return db
      .select({ id: chapters.id, title: chapters.title, description: chapters.description, order: chapters.order })
      .from(chapters)
      .where(and(eq(chapters.subjectId, subjectId), isNull(chapters.deletedAt)))
      .orderBy(asc(chapters.order));
  }

  async getChapterDetail(chapterId: string) {
    const [chapter] = await db
      .select({ id: chapters.id, subjectId: chapters.subjectId, title: chapters.title, description: chapters.description, order: chapters.order })
      .from(chapters)
      .where(and(eq(chapters.id, chapterId), isNull(chapters.deletedAt)))
      .limit(1);
    if (!chapter) throw new NotFoundError('Chapter not found');

    const [chapterTopics, chapterTests, chapterPractices] = await Promise.all([
      db.select({ id: topics.id, title: topics.title, order: topics.order, estimatedDuration: topics.estimatedDuration }).from(topics).where(and(eq(topics.chapterId, chapterId), isNull(topics.deletedAt))).orderBy(asc(topics.order)),
      db.select({ id: tests.id, title: tests.title }).from(tests).where(and(eq(tests.chapterId, chapterId), isNull(tests.deletedAt))).orderBy(asc(tests.createdAt)),
      db.select({ id: practices.id, title: practices.title }).from(practices).where(and(eq(practices.chapterId, chapterId), isNull(practices.deletedAt))).orderBy(asc(practices.createdAt)),
    ]);

    return { ...chapter, topics: chapterTopics, tests: chapterTests, practices: chapterPractices };
  }

  async getTopicDetail(topicId: string) {
    const [topic] = await db
      .select({ id: topics.id, chapterId: topics.chapterId, title: topics.title, explanation: topics.explanation, videoUrl: topics.videoUrl, estimatedDuration: topics.estimatedDuration, order: topics.order })
      .from(topics)
      .where(and(eq(topics.id, topicId), isNull(topics.deletedAt)))
      .limit(1);
    if (!topic) throw new NotFoundError('Topic not found');

    const images = await db
      .select({ id: topicImages.id, imageUrl: topicImages.imageUrl, caption: topicImages.caption, displayOrder: topicImages.displayOrder })
      .from(topicImages)
      .where(and(eq(topicImages.topicId, topicId), isNull(topicImages.deletedAt)))
      .orderBy(asc(topicImages.displayOrder));

    return { ...topic, images };
  }

  async getTestDetail(testId: string) {
    const [test] = await db
      .select({ id: tests.id, title: tests.title, chapterId: tests.chapterId })
      .from(tests)
      .where(and(eq(tests.id, testId), isNull(tests.deletedAt)))
      .limit(1);
    if (!test) throw new NotFoundError('Test not found');

    const testQuestions = await db
      .select({ id: questions.id, question: questions.question })
      .from(questions)
      .where(and(eq(questions.testId, testId), isNull(questions.deletedAt)))
      .orderBy(asc(questions.createdAt));

    const questionIds = testQuestions.map((q) => q.id);
    const allOptions = questionIds.length
      ? await db
          .select({ id: options.id, optionText: options.optionText, questionId: options.questionId })
          .from(options)
          .where(and(inArray(options.questionId, questionIds), isNull(options.deletedAt)))
          .orderBy(asc(options.createdAt))
      : [];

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

  async submitTest(testId: string, answers: AnswerInput[]) {
    const [test] = await db
      .select({ id: tests.id })
      .from(tests)
      .where(and(eq(tests.id, testId), isNull(tests.deletedAt)))
      .limit(1);
    if (!test) throw new NotFoundError('Test not found');

    const testQuestions = await db
      .select({ id: questions.id, question: questions.question, explanation: questions.explanation })
      .from(questions)
      .where(and(eq(questions.testId, testId), isNull(questions.deletedAt)))
      .orderBy(asc(questions.createdAt));

    const questionIds = testQuestions.map((q) => q.id);
    const allOptions = questionIds.length
      ? await db
          .select({ id: options.id, questionId: options.questionId, optionText: options.optionText, isCorrect: options.isCorrect })
          .from(options)
          .where(and(inArray(options.questionId, questionIds), isNull(options.deletedAt)))
      : [];

    const correctOptionByQuestion = new Map<string, string>();
    for (const option of allOptions) {
      if (option.isCorrect) correctOptionByQuestion.set(option.questionId, option.id);
    }

    const selectedOptionByQuestion = new Map<string, string>();
    for (const answer of answers) selectedOptionByQuestion.set(answer.questionId, answer.optionId);

    let score = 0;
    const results = testQuestions.map((q) => {
      const selectedOptionId = selectedOptionByQuestion.get(q.id) ?? null;
      const correctOptionId = correctOptionByQuestion.get(q.id) ?? null;
      const isCorrect = selectedOptionId !== null && selectedOptionId === correctOptionId;
      if (isCorrect) score += 1;
      return { questionId: q.id, question: q.question, selectedOptionId, correctOptionId, isCorrect, explanation: q.explanation };
    });

    return { testId, score, total: testQuestions.length, results };
  }

  async getPracticeDetail(practiceId: string) {
    const [practice] = await db
      .select({ id: practices.id, chapterId: practices.chapterId, title: practices.title, instructions: practices.instructions })
      .from(practices)
      .where(and(eq(practices.id, practiceId), isNull(practices.deletedAt)))
      .limit(1);
    if (!practice) throw new NotFoundError('Practice not found');
    return practice;
  }

  async getMe(userId: string) {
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
      })
      .from(user)
      .leftJoin(studentProfiles, eq(studentProfiles.userId, user.id))
      .leftJoin(standards, and(eq(standards.id, studentProfiles.standardId), isNull(standards.deletedAt)))
      .where(eq(user.id, userId))
      .limit(1);
    if (!me) throw new NotFoundError('User not found');
    return me;
  }

  /**
   * Sets (or changes) the authenticated student's chosen standard. Used during
   * post-signup onboarding and whenever a student switches standard. Validates
   * that the standard exists and is not soft-deleted before persisting.
   */
  async setMyStandard(userId: string, standardId: string) {
    const [standard] = await db
      .select({ id: standards.id, name: standards.name, order: standards.order })
      .from(standards)
      .where(and(eq(standards.id, standardId), isNull(standards.deletedAt)))
      .limit(1);
    if (!standard) throw new NotFoundError('Standard not found');

    await db
      .insert(studentProfiles)
      .values({ userId, standardId })
      .onConflictDoUpdate({
        target: studentProfiles.userId,
        set: { standardId, updatedAt: new Date() },
      });

    return { standardId, standard };
  }
}

export const studentService = new StudentService();
