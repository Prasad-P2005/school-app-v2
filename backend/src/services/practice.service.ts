import { practiceRepository } from '../repositories/practice.repository.js';
import { BaseService } from './base.service.js';

export const practiceService = new BaseService(practiceRepository, 'Practice');
