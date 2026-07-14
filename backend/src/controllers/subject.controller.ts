import { subjectService } from '../services/subject.service.js';
import { BaseController } from './base.controller.js';

export const subjectController = new BaseController(subjectService, 'Subject');
