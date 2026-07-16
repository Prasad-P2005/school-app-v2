import { and, eq, inArray, isNull } from 'drizzle-orm';
import { db } from '../db/index.js';
import { options, questions, tests } from '../db/schema/index.js';
import { BaseRepository, type DbExecutor } from './base.repository.js';

const now = () => new Date();

/**
 * Soft-deletes every question (and its options) belonging to the given tests.
 * Shared by the test repository and the chapter/subject cascades.
 */
export async function softDeleteTestChildren(testIds: string[], tx: DbExecutor): Promise<void> {
  if (testIds.length === 0) return;

  const testQuestions = await tx
    .select({ id: questions.id })
    .from(questions)
    .where(and(inArray(questions.testId, testIds), isNull(questions.deletedAt)));
  const questionIds = testQuestions.map((q) => q.id);

  if (questionIds.length > 0) {
    await tx
      .update(options)
      .set({ deletedAt: now(), updatedAt: now() })
      .where(and(inArray(options.questionId, questionIds), isNull(options.deletedAt)));

    await tx
      .update(questions)
      .set({ deletedAt: now(), updatedAt: now() })
      .where(and(inArray(questions.id, questionIds), isNull(questions.deletedAt)));
  }
}

class TestRepository extends BaseRepository<typeof tests> {
  async delete(id: string) {
    return db.transaction(async (tx) => {
      const deleted = await this.softDeleteById(id, tx);
      if (!deleted) return undefined;
      await softDeleteTestChildren([id], tx);
      return deleted;
    });
  }
}

export const testRepository = new TestRepository(
  tests,
  [tests.title],
  { title: tests.title, createdAt: tests.createdAt },
);
