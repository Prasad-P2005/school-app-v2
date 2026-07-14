import { questionService } from '../services/question.service.js';
import { BaseController } from './base.controller.js';

export const questionController = new BaseController(questionService, 'Question');
