import { options } from '../db/schema/index.js';
import { BaseRepository } from './base.repository.js';

export const optionRepository = new BaseRepository(
  options,
  [options.optionText],
  { createdAt: options.createdAt },
);
