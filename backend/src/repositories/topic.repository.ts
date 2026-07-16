import { and, inArray, isNull } from 'drizzle-orm';
import { db } from '../db/index.js';
import { topicImages, topics } from '../db/schema/index.js';
import { BaseRepository, type DbExecutor } from './base.repository.js';

const now = () => new Date();

/**
 * Soft-deletes every image belonging to the given topics. Shared by the topic
 * repository and the chapter/subject cascades.
 */
export async function softDeleteTopicChildren(topicIds: string[], tx: DbExecutor): Promise<void> {
  if (topicIds.length === 0) return;
  await tx
    .update(topicImages)
    .set({ deletedAt: now(), updatedAt: now() })
    .where(and(inArray(topicImages.topicId, topicIds), isNull(topicImages.deletedAt)));
}

class TopicRepository extends BaseRepository<typeof topics> {
  async delete(id: string) {
    return db.transaction(async (tx) => {
      const deleted = await this.softDeleteById(id, tx);
      if (!deleted) return undefined;
      await softDeleteTopicChildren([id], tx);
      return deleted;
    });
  }
}

export const topicRepository = new TopicRepository(
  topics,
  [topics.title, topics.explanation],
  { title: topics.title, order: topics.order, estimatedDuration: topics.estimatedDuration, createdAt: topics.createdAt },
);
