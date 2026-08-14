import { BaseController } from './base.controller.js';
import { activityService } from '../services/activity.service.js';

export const activityController = new BaseController(activityService, 'Activity');
