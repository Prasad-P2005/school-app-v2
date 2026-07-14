import { testRepository } from '../repositories/test.repository.js';
import { BaseService } from './base.service.js';

export const testService = new BaseService(testRepository, 'Test');
