import { topics } from '../db/schema/index.js';
import { BaseRepository } from './base.repository.js';

export const topicRepository = new BaseRepository(
  topics,
  [topics.title, topics.explanation],
  { title: topics.title, order: topics.order, estimatedDuration: topics.estimatedDuration, createdAt: topics.createdAt },
);
