import { subjects } from '../db/schema/index.js';
import { BaseRepository } from './base.repository.js';

export const subjectRepository = new BaseRepository(
  subjects,
  [subjects.name],
  { name: subjects.name, order: subjects.order, createdAt: subjects.createdAt },
);
