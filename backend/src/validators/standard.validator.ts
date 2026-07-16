import { z } from 'zod';
import { positiveOrder } from './common.validators.js';

export const createStandardSchema = z.object({ name: z.string().trim().min(1).max(80), order: positiveOrder }).strict();
export const updateStandardSchema = createStandardSchema.partial();
