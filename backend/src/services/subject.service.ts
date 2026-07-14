import { subjectRepository } from '../repositories/subject.repository.js';
import { BaseService } from './base.service.js';

export const subjectService = new BaseService(subjectRepository, 'Subject');
