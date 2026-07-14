import { practices } from '../db/schema/index.js';
import { BaseRepository } from './base.repository.js';

export const practiceRepository = new BaseRepository(
  practices,
  [practices.title, practices.instructions],
  { title: practices.title, createdAt: practices.createdAt },
);
