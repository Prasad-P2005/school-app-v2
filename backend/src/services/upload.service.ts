import { and, eq, isNull, max } from 'drizzle-orm';

import { db } from '../db/index.js';
import { topicImages } from '../db/schema/index.js';
import { NotFoundError } from '../errors/app-error.js';
import { logger } from '../config/logger.js';
import { topicImageRepository } from '../repositories/topic-image.repository.js';
import { topicRepository } from '../repositories/topic.repository.js';
import { cloudinaryStorageService, type StoredFile } from '../storage/storage-service.js';
import { deleteAssetsBestEffort } from './media-cleanup.service.js';

const MAX_ORDER_RETRIES = 3;

/**
 * Narrows a Cloudinary resource_type string to the delete() overload's type so a
 * compensating delete targets the correct resource family.
 */
function deleteResourceType(resourceType: string): 'image' | 'video' | 'raw' {
  return resourceType === 'video' || resourceType === 'raw' ? resourceType : 'image';
}

/**
 * Best-effort compensating delete of an already-uploaded Cloudinary asset when a
 * subsequent DB write fails, so we don't leak orphaned storage. Failures here are
 * logged but never mask the original error.
 */
async function deleteOrphan(stored: StoredFile): Promise<void> {
  try {
    await cloudinaryStorageService.delete(stored.publicId, deleteResourceType(stored.resourceType));
  } catch (cleanupError) {
    logger.error(
      { err: cleanupError, publicId: stored.publicId },
      'Failed to delete orphaned Cloudinary asset after DB failure',
    );
  }
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { code?: string }).code === '23505';
}

/**
 * Orchestrates Cloudinary uploads combined with database writes so the admin
 * never has to copy/paste URLs: they upload a file and the backend uploads it to
 * Cloudinary and creates/updates the corresponding record in one step.
 */
export class UploadService {
  /**
   * Uploads an image to Cloudinary and creates a `topic_images` record. When
   * `displayOrder` is omitted it is auto-calculated as max(existing) + 1 so the
   * admin doesn't have to manage ordering by hand.
   *
   * If any DB write fails the just-uploaded Cloudinary asset is deleted so it is
   * not orphaned. The max-order read+insert can race two concurrent uploads into
   * the same display_order, so we catch the unique-violation on
   * `topic_images_topic_id_display_order_unique_idx` and retry with a fresh max.
   */
  async uploadTopicImage(
    topicId: string,
    file: Express.Multer.File,
    caption?: string,
    displayOrder?: number,
  ): Promise<unknown> {
    const topic = await topicRepository.findById(topicId);
    if (!topic) throw new NotFoundError('Topic not found');

    const stored = await cloudinaryStorageService.upload(file, `student-app/topics/${topicId}/images`);

    const explicitOrder =
      displayOrder !== undefined && !Number.isNaN(displayOrder) ? displayOrder : undefined;

    try {
      for (let attempt = 0; ; attempt += 1) {
        let order = explicitOrder;
        if (order === undefined) {
          const rows = await db
            .select({ maxOrder: max(topicImages.displayOrder) })
            .from(topicImages)
            .where(and(eq(topicImages.topicId, topicId), isNull(topicImages.deletedAt)));
          order = (rows[0]?.maxOrder ?? 0) + 1;
        }

        try {
          return await topicImageRepository.create({
            topicId,
            imageUrl: stored.url,
            caption: caption ?? null,
            displayOrder: order,
          });
        } catch (error) {
          // Only auto-derived orders can race; retry with a fresh max. An
          // explicit order that collides is a genuine caller error — rethrow.
          if (explicitOrder === undefined && isUniqueViolation(error) && attempt < MAX_ORDER_RETRIES) {
            continue;
          }
          throw error;
        }
      }
    } catch (error) {
      await deleteOrphan(stored);
      throw error;
    }
  }

  /**
   * Uploads a video (or audio) file to Cloudinary and sets it as the topic's
   * `videoUrl` **and** `videoPublicId` — the public id is what the media-cleanup
   * service keys on, so forgetting it would orphan the asset on later
   * replace/delete. A previously stored Cloudinary video (if any) is destroyed.
   * Cloudinary groups audio under the "video" resource type, so this works for
   * both. If the topic disappeared after upload, or the DB write fails, the
   * just-uploaded Cloudinary asset is deleted so it is not orphaned.
   */
  async uploadTopicVideo(topicId: string, file: Express.Multer.File): Promise<unknown> {
    const topic = await topicRepository.findById(topicId);
    if (!topic) throw new NotFoundError('Topic not found');

    const stored = await cloudinaryStorageService.upload(file, `student-app/topics/${topicId}/videos`);

    try {
      const updated = await topicRepository.update(topicId, {
        videoUrl: stored.url,
        videoPublicId: stored.publicId,
      });
      if (!updated) throw new NotFoundError('Topic not found');

      // The replaced asset is only destroyed after the row change commits, so a
      // failed update never destroys a video the topic still references.
      if (topic.videoPublicId && topic.videoPublicId !== stored.publicId) {
        await deleteAssetsBestEffort([{ publicId: topic.videoPublicId, resourceType: 'video' }]);
      }
      return updated;
    } catch (error) {
      await deleteOrphan(stored);
      throw error;
    }
  }
}

export const uploadService = new UploadService();
