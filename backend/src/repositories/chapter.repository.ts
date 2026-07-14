import { chapters } from '../db/schema/index.js';
import { BaseRepository } from './base.repository.js';

export const chapterRepository = new BaseRepository(
  chapters,
  [chapters.title, chapters.description],
  { title: chapters.title, order: chapters.order, createdAt: chapters.createdAt },
);
