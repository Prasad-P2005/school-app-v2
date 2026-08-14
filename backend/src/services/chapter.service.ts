import { chapters } from '../db/schema/index.js';
import type { CreateInput } from '../repositories/base.repository.js';
import { chapterRepository } from '../repositories/chapter.repository.js';
import { BaseService } from './base.service.js';
import { collectChapterMediaAssets, deleteAssetsBestEffort } from './media-cleanup.service.js';
import { nextOrder } from './order.util.js';

/**
 * Chapter deletion cascades a soft delete over its topics (and their images).
 * The descendant Cloudinary assets are collected first and destroyed after the
 * transaction commits, best-effort.
 */
class ChapterService extends BaseService<typeof chapters> {
  /** New units are appended at the end of their subject; clients never pick the order. */
  override async create(data: Omit<CreateInput<typeof chapters>, 'order'> & { order?: number }) {
    const order = data.order ?? (await nextOrder(chapters, chapters.order, chapters.subjectId, data.subjectId));
    return super.create({ ...data, order });
  }

  async delete(id: string) {
    const assets = await collectChapterMediaAssets([id]);
    const deleted = await super.delete(id);
    await deleteAssetsBestEffort(assets);
    return deleted;
  }
}

export const chapterService = new ChapterService(chapterRepository, 'Chapter');
