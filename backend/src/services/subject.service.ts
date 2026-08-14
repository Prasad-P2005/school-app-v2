import { subjects } from '../db/schema/index.js';
import { subjectRepository } from '../repositories/subject.repository.js';
import { BaseService } from './base.service.js';
import { collectSubjectMediaAssets, deleteAssetsBestEffort } from './media-cleanup.service.js';

/**
 * Subject deletion cascades a soft delete over its chapters, topics and topic
 * images. The descendant Cloudinary assets are collected first and destroyed
 * after the transaction commits, best-effort.
 */
class SubjectService extends BaseService<typeof subjects> {
  async delete(id: string) {
    const assets = await collectSubjectMediaAssets(id);
    const deleted = await super.delete(id);
    await deleteAssetsBestEffort(assets);
    return deleted;
  }
}

export const subjectService = new SubjectService(subjectRepository, 'Subject');
