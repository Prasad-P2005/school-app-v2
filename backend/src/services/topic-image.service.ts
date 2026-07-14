import { topicImageRepository } from '../repositories/topic-image.repository.js';
import { BaseService } from './base.service.js';

export const topicImageService = new BaseService(topicImageRepository, 'Topic image');
