import { BaseController } from './base.controller.js';
import { lessonStepItemService } from '../services/lesson-step-item.service.js';

export const lessonStepItemController = new BaseController(lessonStepItemService, 'Lesson step item');
