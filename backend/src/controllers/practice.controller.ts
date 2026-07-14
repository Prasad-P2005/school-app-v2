import { practiceService } from '../services/practice.service.js';
import { BaseController } from './base.controller.js';

export const practiceController = new BaseController(practiceService, 'Practice');
