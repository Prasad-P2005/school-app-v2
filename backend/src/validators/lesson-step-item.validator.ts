import { z } from 'zod';
import { positiveOrder } from './common.validators.js';

export const createLessonStepItemSchema = z.object({
  stepId: z.string().uuid(),
  glyph: z.string().trim().max(16).nullable().optional(),
  imageUrl: z.string().url().nullable().optional(),
  imagePublicId: z.string().trim().max(255).nullable().optional(),
  labelEn: z.string().trim().min(1).max(120),
  labelMr: z.string().trim().max(120).nullable().optional(),
  // Only `sum` uses 2. The table holds the same bound as a check constraint.
  groupIndex: z.coerce.number().int().min(1).max(2).optional(),
  isCorrect: z.boolean().optional(),
  order: positiveOrder,
}).strict();

export const updateLessonStepItemSchema = createLessonStepItemSchema.partial();
