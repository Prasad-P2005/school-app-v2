import { lessonSteps } from '../db/schema/index.js';
import type { UpdateInput } from '../repositories/base.repository.js';
import { lessonStepRepository } from '../repositories/lesson-step.repository.js';
import { BaseService } from './base.service.js';
import { deleteAssetsBestEffort } from './media-cleanup.service.js';

/**
 * Generic step CRUD plus the Cloudinary asset lifecycle. Best-effort — the row
 * change has already committed by the time the destroy runs, so a storage
 * failure must not fail the request.
 *
 * No cross-row validation here on purpose: a step is created before any of its
 * items exist, so "a quiz has exactly one correct item" cannot be true at create
 * time. The admin form enforces it and the player degrades safely. Spec §6.3.
 */
class LessonStepService extends BaseService<typeof lessonSteps> {
  async update(id: string, data: UpdateInput<typeof lessonSteps>) {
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

export const lessonStepService = new LessonStepService(lessonStepRepository, 'Lesson step');
