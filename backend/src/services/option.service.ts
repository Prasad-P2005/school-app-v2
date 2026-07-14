import { optionRepository } from '../repositories/option.repository.js';
import { BaseService } from './base.service.js';

export const optionService = new BaseService(optionRepository, 'Option');
