import { optionService } from '../services/option.service.js';
import { BaseController } from './base.controller.js';

export const optionController = new BaseController(optionService, 'Option');
