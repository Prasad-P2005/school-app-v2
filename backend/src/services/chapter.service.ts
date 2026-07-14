import { chapterRepository } from '../repositories/chapter.repository.js';
import { BaseService } from './base.service.js';

export const chapterService = new BaseService(chapterRepository, 'Chapter');
