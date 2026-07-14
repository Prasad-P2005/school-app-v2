import { testService } from '../services/test.service.js';
import { BaseController } from './base.controller.js';

export const testController = new BaseController(testService, 'Test');
