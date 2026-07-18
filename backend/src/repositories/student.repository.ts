import { and, asc, eq, inArray, isNull, sql } from 'drizzle-orm';

import { db } from '../db/index.js';
import { chapters, options, parentDetails, practices, questions, standards, studentProfiles, subjects, tests, topicImages, topics, user } from '../db/schema/index.js';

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

  listTopicsByChapter(chapterId: string) {
    return db
      .select({ id: topics.id, title: topics.title, order: topics.order, estimatedDuration: topics.estimatedDuration })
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
      .select({ id: topics.id, chapterId: topics.chapterId, title: topics.title, explanation: topics.explanation, videoUrl: topics.videoUrl, estimatedDuration: topics.estimatedDuration, order: topics.order })
      .from(topics)
      .where(and(eq(topics.id, topicId), isNull(topics.deletedAt)))
      .limit(1);
    return topic;
  },

  listImagesByTopic(topicId: string) {
    return db
      .select({ id: topicImages.id, imageUrl: topicImages.imageUrl, caption: topicImages.caption, displayOrder: topicImages.displayOrder })
      .from(topicImages)
      .where(and(eq(topicImages.topicId, topicId), isNull(topicImages.deletedAt)))
      .orderBy(asc(topicImages.displayOrder));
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
};
