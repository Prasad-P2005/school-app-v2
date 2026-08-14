import { topicImages } from '../db/schema/index.js';
import type { UpdateInput } from '../repositories/base.repository.js';
import { topicImageRepository } from '../repositories/topic-image.repository.js';
import { BaseService } from './base.service.js';
import { deleteAssetsBestEffort } from './media-cleanup.service.js';

/**
 * Extends the generic topic-image CRUD with the Cloudinary asset lifecycle:
 * destroying the previous asset when an image row is deleted or its URL is
 * replaced. Best-effort — the row change has already committed by then.
 */
class TopicImageService extends BaseService<typeof topicImages> {
  async update(id: string, data: UpdateInput<typeof topicImages>) {
    const existing = await this.findById(id);
    const updated = await super.update(id, data);

    const imageReplaced = data.imageUrl !== undefined && data.imageUrl !== existing.imageUrl;
    if (imageReplaced && existing.publicId) {
      await deleteAssetsBestEffort([{ publicId: existing.publicId, resourceType: 'image' }]);
    }

    return updated;
  }

  async delete(id: string) {
    const existing = await this.findById(id);
    const deleted = await super.delete(id);
    if (existing.publicId) {
      await deleteAssetsBestEffort([{ publicId: existing.publicId, resourceType: 'image' }]);
    }
    return deleted;
  }
}

export const topicImageService = new TopicImageService(topicImageRepository, 'Topic image');
