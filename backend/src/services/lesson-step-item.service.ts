import { lessonStepItems } from '../db/schema/index.js';
import type { UpdateInput } from '../repositories/base.repository.js';
import { lessonStepItemRepository } from '../repositories/lesson-step-item.repository.js';
import { BaseService } from './base.service.js';
import { deleteAssetsBestEffort } from './media-cleanup.service.js';

/** Generic item CRUD plus the Cloudinary asset lifecycle. See the step service. */
class LessonStepItemService extends BaseService<typeof lessonStepItems> {
  async update(id: string, data: UpdateInput<typeof lessonStepItems>) {
    const existing = await this.findById(id);
    const updated = await super.update(id, data);

    const imageReplaced = data.imageUrl !== undefined && data.imageUrl !== existing.imageUrl;
    if (imageReplaced && existing.imagePublicId) {
      await deleteAssetsBestEffort([{ publicId: existing.imagePublicId, resourceType: 'image' }]);
    }

    return updated;
  }

  async delete(id: string) {
    const existing = await this.findById(id);
    const deleted = await super.delete(id);
    if (existing.imagePublicId) {
      await deleteAssetsBestEffort([{ publicId: existing.imagePublicId, resourceType: 'image' }]);
    }
    return deleted;
  }
}

export const lessonStepItemService = new LessonStepItemService(lessonStepItemRepository, 'Lesson step item');
