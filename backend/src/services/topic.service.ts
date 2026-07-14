import { topicRepository } from '../repositories/topic.repository.js';
import { BaseService } from './base.service.js';

export const topicService = new BaseService(topicRepository, 'Topic');
