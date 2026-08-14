import { subjects } from '../db/schema/index.js';
import type { CreateInput } from '../repositories/base.repository.js';
import { subjectRepository } from '../repositories/subject.repository.js';
import { BaseService } from './base.service.js';
import { collectSubjectMediaAssets, deleteAssetsBestEffort } from './media-cleanup.service.js';
import { nextOrder } from './order.util.js';

/**
 * Subject deletion cascades a soft delete over its chapters, topics and topic
 * images. The descendant Cloudinary assets are collected first and destroyed
 * after the transaction commits, best-effort.
 */
class SubjectService extends BaseService<typeof subjects> {
  /** New subjects are appended at the end of their class; clients never pick the order. */
  override async create(data: Omit<CreateInput<typeof subjects>, 'order'> & { order?: number }) {
    const order = data.order ?? (await nextOrder(subjects, subjects.order, subjects.standardId, data.standardId));
    return super.create({ ...data, order });
  }

  async delete(id: string) {
    const assets = await collectSubjectMediaAssets(id);
    const deleted = await super.delete(id);
    await deleteAssetsBestEffort(assets);
    return deleted;
  }
}

export const subjectService = new SubjectService(subjectRepository, 'Subject');
