import { tests } from '../db/schema/index.js';
import { BaseRepository } from './base.repository.js';

export const testRepository = new BaseRepository(
  tests,
  [tests.title],
  { title: tests.title, createdAt: tests.createdAt },
);
