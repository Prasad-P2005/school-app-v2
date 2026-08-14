import { topics } from '../db/schema/index.js';
import type { CreateInput, UpdateInput } from '../repositories/base.repository.js';
import { topicRepository } from '../repositories/topic.repository.js';
import { BaseService } from './base.service.js';
import { collectTopicMediaAssets, deleteAssetsBestEffort } from './media-cleanup.service.js';
import { nextOrder } from './order.util.js';

/**
 * Extends the generic topic CRUD with the Cloudinary asset lifecycle. When a
 * topic's video URL is replaced, or the topic (and its images) is deleted, the
 * previous Cloudinary assets are destroyed so storage never accumulates
 * orphans. Cleanup is best-effort after the row change commits.
 */
class TopicService extends BaseService<typeof topics> {
  /** New topics are appended at the end of their unit; clients never pick the order. */
  override async create(data: Omit<CreateInput<typeof topics>, 'order'> & { order?: number }) {
    const order = data.order ?? (await nextOrder(topics, topics.order, topics.chapterId, data.chapterId));
    return super.create({ ...data, order });
  }

  async update(id: string, data: UpdateInput<typeof topics>) {
    const existing = await this.findById(id);
    const updated = await super.update(id, data);

    const videoReplaced = data.videoUrl !== undefined && data.videoUrl !== existing.videoUrl;
    if (videoReplaced && existing.videoPublicId) {
      await deleteAssetsBestEffort([{ publicId: existing.videoPublicId, resourceType: 'video' }]);
    }

    return updated;
  }

  async delete(id: string) {
    // Collected before the soft delete, while the rows are still queryable.
    const assets = await collectTopicMediaAssets([id]);
    const deleted = await super.delete(id);
    await deleteAssetsBestEffort(assets);
    return deleted;
  }
}

export const topicService = new TopicService(topicRepository, 'Topic');
