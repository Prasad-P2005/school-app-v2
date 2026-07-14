import { standardRepository } from '../repositories/standard.repository.js';
import { BaseService } from './base.service.js';

export const standardService = new BaseService(standardRepository, 'Standard');
