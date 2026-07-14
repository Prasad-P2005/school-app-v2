import { questions } from '../db/schema/index.js';
import { BaseRepository } from './base.repository.js';

export const questionRepository = new BaseRepository(
  questions,
  [questions.question, questions.explanation],
  { createdAt: questions.createdAt },
);
