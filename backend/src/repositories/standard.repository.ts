import { standards } from '../db/schema/index.js';
import { BaseRepository } from './base.repository.js';

export const standardRepository = new BaseRepository(
  standards,
  [standards.name],
  { name: standards.name, order: standards.order, createdAt: standards.createdAt },
);
