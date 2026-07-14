import { chapterService } from '../services/chapter.service.js';
import { BaseController } from './base.controller.js';

export const chapterController = new BaseController(chapterService, 'Chapter');
