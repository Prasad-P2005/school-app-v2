import { z } from 'zod';
import { positiveOrder } from './common.validators.js';

export const createSubjectSchema = z.object({ standardId: z.string().uuid(), name: z.string().trim().min(1).max(120), order: positiveOrder }).strict();
export const updateSubjectSchema = createSubjectSchema.partial();
