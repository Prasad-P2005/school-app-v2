import { and, eq, inArray, isNull } from 'drizzle-orm';

import { logger } from '../config/logger.js';
import { db } from '../db/index.js';
import { chapters, lessonStepItems, lessonSteps, topicImages, topics } from '../db/schema/index.js';
import { cloudinaryStorageService } from '../storage/storage-service.js';

/** A Cloudinary asset referenced by a content row that is being removed. */
export interface MediaAsset {
  publicId: string;
  resourceType: 'image' | 'video';
}

/**
 * Collects the Cloudinary assets (topic images + topic videos) still attached
 * to the given live topics. Called BEFORE a soft delete so the asset ids are
 * still queryable; rows without a publicId (seeded placeholder URLs, `local:`
 * video keys) are skipped, so nothing foreign ever reaches the destroy call.
 */
async function collectTopicMediaAssets(topicIds: string[]): Promise<MediaAsset[]> {
  if (topicIds.length === 0) return [];

  const [imageRows, topicRows, stepRows, itemRows] = await Promise.all([
    db
      .select({ publicId: topicImages.publicId })
      .from(topicImages)
      .where(and(inArray(topicImages.topicId, topicIds), isNull(topicImages.deletedAt))),
    db
      .select({ videoPublicId: topics.videoPublicId })
      .from(topics)
      .where(and(inArray(topics.id, topicIds), isNull(topics.deletedAt))),
    db
      .select({ publicId: lessonSteps.imagePublicId, id: lessonSteps.id })
      .from(lessonSteps)
      .where(and(inArray(lessonSteps.topicId, topicIds), isNull(lessonSteps.deletedAt))),
    db
      .select({ publicId: lessonStepItems.imagePublicId })
      .from(lessonStepItems)
      .innerJoin(lessonSteps, eq(lessonStepItems.stepId, lessonSteps.id))
      .where(and(inArray(lessonSteps.topicId, topicIds), isNull(lessonStepItems.deletedAt))),
  ]);

  return [
    ...imageRows.flatMap((row) => (row.publicId ? [{ publicId: row.publicId, resourceType: 'image' as const }] : [])),
    ...topicRows.flatMap((row) => (row.videoPublicId ? [{ publicId: row.videoPublicId, resourceType: 'video' as const }] : [])),
    ...stepRows.flatMap((row) => (row.publicId ? [{ publicId: row.publicId, resourceType: 'image' as const }] : [])),
    ...itemRows.flatMap((row) => (row.publicId ? [{ publicId: row.publicId, resourceType: 'image' as const }] : [])),
  ];
}

/** Collects media assets for every live topic under the given chapters. */
export async function collectChapterMediaAssets(chapterIds: string[]): Promise<MediaAsset[]> {
  if (chapterIds.length === 0) return [];

  const topicRows = await db
    .select({ id: topics.id })
    .from(topics)
    .where(and(inArray(topics.chapterId, chapterIds), isNull(topics.deletedAt)));

  return collectTopicMediaAssets(topicRows.map((row) => row.id));
}

/** Collects media assets for every live topic under a subject's chapters. */
export async function collectSubjectMediaAssets(subjectId: string): Promise<MediaAsset[]> {
  const chapterRows = await db
    .select({ id: chapters.id })
    .from(chapters)
    .where(and(eq(chapters.subjectId, subjectId), isNull(chapters.deletedAt)));

  return collectChapterMediaAssets(chapterRows.map((row) => row.id));
}

/** Exposed for the topic service, which deletes exactly one topic at a time. */
export { collectTopicMediaAssets };

/**
 * Deletes Cloudinary assets best-effort: a failed destroy is logged and
 * swallowed — the database rows are already soft-deleted at this point, so
 * failing the request would only confuse the admin into retrying a delete that
 * already happened. Orphaned assets are a storage-cost nuisance, not a
 * correctness problem.
 */
export async function deleteAssetsBestEffort(assets: MediaAsset[]): Promise<void> {
  await Promise.all(
    assets.map(({ publicId, resourceType }) =>
      cloudinaryStorageService.delete(publicId, resourceType).catch((error: unknown) => {
        logger.warn({ err: error, publicId }, 'Failed to delete Cloudinary asset');
      }),
    ),
  );
}
