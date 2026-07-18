import { NotFoundError, ValidationError } from '../errors/app-error.js';
import { studentRepository } from '../repositories/student.repository.js';

interface AnswerInput {
  questionId: string;
  optionId: string;
}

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

  async getChapterDetail(chapterId: string) {
    const chapter = await studentRepository.findChapter(chapterId);
    if (!chapter) throw new NotFoundError('Chapter not found');

    const [chapterTopics, chapterTests, chapterPractices] = await Promise.all([
      studentRepository.listTopicsByChapter(chapterId),
      studentRepository.listTestsByChapter(chapterId),
      studentRepository.listPracticesByChapter(chapterId),
    ]);

    return { ...chapter, topics: chapterTopics, tests: chapterTests, practices: chapterPractices };
  }

  async getTopicDetail(topicId: string) {
    const topic = await studentRepository.findTopic(topicId);
    if (!topic) throw new NotFoundError('Topic not found');

    const images = await studentRepository.listImagesByTopic(topicId);

    return { ...topic, images };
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

  async submitTest(testId: string, answers: AnswerInput[]) {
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

    return { testId, score, total: testQuestions.length, results };
  }

  async getPracticeDetail(practiceId: string) {
    const practice = await studentRepository.findPractice(practiceId);
    if (!practice) throw new NotFoundError('Practice not found');
    return practice;
  }

  async getMe(userId: string) {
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
    if (!me.standardId) nextStep = 'student';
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
}

export const studentService = new StudentService();
