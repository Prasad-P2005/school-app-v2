import { standardService } from '../services/standard.service.js';
import { BaseController } from './base.controller.js';

export const standardController = new BaseController(standardService, 'Standard');
