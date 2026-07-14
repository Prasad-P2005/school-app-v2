import { topicImages } from '../db/schema/index.js';
import { BaseRepository } from './base.repository.js';

export const topicImageRepository = new BaseRepository(
  topicImages,
  [topicImages.caption, topicImages.imageUrl],
  { displayOrder: topicImages.displayOrder, createdAt: topicImages.createdAt },
);
