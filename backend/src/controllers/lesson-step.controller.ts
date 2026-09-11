import { BaseController } from './base.controller.js';
import { lessonStepService } from '../services/lesson-step.service.js';

export const lessonStepController = new BaseController(lessonStepService, 'Lesson step');
