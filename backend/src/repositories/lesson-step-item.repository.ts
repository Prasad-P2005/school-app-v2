import { lessonStepItems } from '../db/schema/index.js';
import { BaseRepository } from './base.repository.js';

export const lessonStepItemRepository = new BaseRepository(
  lessonStepItems,
  [lessonStepItems.labelEn],
  { order: lessonStepItems.order, createdAt: lessonStepItems.createdAt },
);
