import { chapters } from '../db/schema/index.js';
import { chapterRepository } from '../repositories/chapter.repository.js';
import { BaseService } from './base.service.js';
import { collectChapterMediaAssets, deleteAssetsBestEffort } from './media-cleanup.service.js';

/**
 * Chapter deletion cascades a soft delete over its topics (and their images).
 * The descendant Cloudinary assets are collected first and destroyed after the
 * transaction commits, best-effort.
 */
class ChapterService extends BaseService<typeof chapters> {
  async delete(id: string) {
    const assets = await collectChapterMediaAssets([id]);
    const deleted = await super.delete(id);
    await deleteAssetsBestEffort(assets);
    return deleted;
  }
}

export const chapterService = new ChapterService(chapterRepository, 'Chapter');
