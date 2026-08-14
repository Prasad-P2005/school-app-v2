import { activityRepository } from '../repositories/activity.repository.js';
import { BaseService } from './base.service.js';

export const activityService = new BaseService(activityRepository, 'Activity');
