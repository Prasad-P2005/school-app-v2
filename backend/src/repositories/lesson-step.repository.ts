import { lessonSteps } from '../db/schema/index.js';
import { BaseRepository } from './base.repository.js';

export const lessonStepRepository = new BaseRepository(
  lessonSteps,
  [lessonSteps.promptEn],
  { order: lessonSteps.order, createdAt: lessonSteps.createdAt },
);
