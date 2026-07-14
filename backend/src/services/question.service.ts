import { questionRepository } from '../repositories/question.repository.js';
import { BaseService } from './base.service.js';

export const questionService = new BaseService(questionRepository, 'Question');
