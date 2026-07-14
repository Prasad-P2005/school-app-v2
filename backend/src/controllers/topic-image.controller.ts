import { topicImageService } from '../services/topic-image.service.js';
import { BaseController } from './base.controller.js';

export const topicImageController = new BaseController(topicImageService, 'Topic image');
