import { and, eq, isNull, max } from 'drizzle-orm';

import { db } from '../db/index.js';
import { topicImages } from '../db/schema/index.js';
import { NotFoundError } from '../errors/app-error.js';
import { topicImageRepository } from '../repositories/topic-image.repository.js';
import { topicRepository } from '../repositories/topic.repository.js';
import { cloudinaryStorageService } from '../storage/storage-service.js';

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

    let order = displayOrder;
    if (order === undefined || Number.isNaN(order)) {
      const rows = await db
        .select({ maxOrder: max(topicImages.displayOrder) })
        .from(topicImages)
        .where(and(eq(topicImages.topicId, topicId), isNull(topicImages.deletedAt)));
      order = (rows[0]?.maxOrder ?? 0) + 1;
    }

    return topicImageRepository.create({
      topicId,
      imageUrl: stored.url,
      caption: caption ?? null,
      displayOrder: order,
    });
  }

  /**
   * Uploads a video (or audio) file to Cloudinary and sets it as the topic's
   * `videoUrl`. Cloudinary groups audio under the "video" resource type, so this
   * works for both.
   */
  async uploadTopicVideo(topicId: string, file: Express.Multer.File): Promise<unknown> {
    const topic = await topicRepository.findById(topicId);
    if (!topic) throw new NotFoundError('Topic not found');

    const stored = await cloudinaryStorageService.upload(file, `student-app/topics/${topicId}/videos`);

    const updated = await topicRepository.update(topicId, { videoUrl: stored.url });
    if (!updated) throw new NotFoundError('Topic not found');
    return updated;
  }
}

export const uploadService = new UploadService();
