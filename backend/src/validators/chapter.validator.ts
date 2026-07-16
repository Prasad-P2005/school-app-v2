import { z } from 'zod';
import { positiveOrder } from './common.validators.js';

export const createChapterSchema = z.object({ subjectId: z.string().uuid(), title: z.string().trim().min(1).max(255), description: z.string().trim().optional().nullable(), order: positiveOrder }).strict();
export const updateChapterSchema = createChapterSchema.partial();
