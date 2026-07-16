import { and, inArray, isNull } from 'drizzle-orm';
import { db } from '../db/index.js';
import { chapters, practices, tests, topics } from '../db/schema/index.js';
import { BaseRepository, type DbExecutor } from './base.repository.js';
import { softDeleteTestChildren } from './test.repository.js';
import { softDeleteTopicChildren } from './topic.repository.js';

const now = () => new Date();

/**
 * Soft-deletes every descendant (topics + images, tests + questions + options,
 * practices) of the given chapters. Shared by the chapter repository and the
 * subject cascade.
 */
export async function softDeleteChapterChildren(chapterIds: string[], tx: DbExecutor): Promise<void> {
  if (chapterIds.length === 0) return;

  const [chapterTopics, chapterTests] = await Promise.all([
    tx.select({ id: topics.id }).from(topics).where(and(inArray(topics.chapterId, chapterIds), isNull(topics.deletedAt))),
    tx.select({ id: tests.id }).from(tests).where(and(inArray(tests.chapterId, chapterIds), isNull(tests.deletedAt))),
  ]);

  const topicIds = chapterTopics.map((t) => t.id);
  const testIds = chapterTests.map((t) => t.id);

  await softDeleteTopicChildren(topicIds, tx);
  await softDeleteTestChildren(testIds, tx);

  if (topicIds.length > 0) {
    await tx
      .update(topics)
      .set({ deletedAt: now(), updatedAt: now() })
      .where(and(inArray(topics.id, topicIds), isNull(topics.deletedAt)));
  }

  if (testIds.length > 0) {
    await tx
      .update(tests)
      .set({ deletedAt: now(), updatedAt: now() })
      .where(and(inArray(tests.id, testIds), isNull(tests.deletedAt)));
  }

  await tx
    .update(practices)
    .set({ deletedAt: now(), updatedAt: now() })
    .where(and(inArray(practices.chapterId, chapterIds), isNull(practices.deletedAt)));
}

class ChapterRepository extends BaseRepository<typeof chapters> {
  async delete(id: string) {
    return db.transaction(async (tx) => {
      const deleted = await this.softDeleteById(id, tx);
      if (!deleted) return undefined;
      await softDeleteChapterChildren([id], tx);
      return deleted;
    });
  }
}

export const chapterRepository = new ChapterRepository(
  chapters,
  [chapters.title, chapters.description],
  { title: chapters.title, order: chapters.order, createdAt: chapters.createdAt },
);
