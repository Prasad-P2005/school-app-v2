import { activities } from '../db/schema/index.js';
import { BaseRepository } from './base.repository.js';

export const activityRepository = new BaseRepository(
  activities,
  [activities.text],
  { order: activities.order, createdAt: activities.createdAt },
);
