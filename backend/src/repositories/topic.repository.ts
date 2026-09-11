import { and, inArray, isNull } from 'drizzle-orm';
import { db } from '../db/index.js';
import { activities, lessonStepItems, lessonSteps, topicImages, topics } from '../db/schema/index.js';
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

  // Activities were missing from this cascade. A soft-deleted topic left its
  // activity rows live, and the DB-level `onDelete: 'cascade'` only fires on a
  // hard delete, which this app never does.
  await tx
    .update(activities)
    .set({ deletedAt: now(), updatedAt: now() })
    .where(and(inArray(activities.topicId, topicIds), isNull(activities.deletedAt)));

  // Items first, then their steps: the item rows are found through `stepId`, so
  // reading them after the steps are hidden would find nothing.
  const stepRows = await tx
    .select({ id: lessonSteps.id })
    .from(lessonSteps)
    .where(and(inArray(lessonSteps.topicId, topicIds), isNull(lessonSteps.deletedAt)));
  const stepIds = stepRows.map((row) => row.id);

  if (stepIds.length > 0) {
    await tx
      .update(lessonStepItems)
      .set({ deletedAt: now(), updatedAt: now() })
      .where(and(inArray(lessonStepItems.stepId, stepIds), isNull(lessonStepItems.deletedAt)));
  }

  await tx
    .update(lessonSteps)
    .set({ deletedAt: now(), updatedAt: now() })
    .where(and(inArray(lessonSteps.topicId, topicIds), isNull(lessonSteps.deletedAt)));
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
