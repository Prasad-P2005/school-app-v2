import { z } from 'zod';
import { positiveOrder } from './common.validators.js';

/** A short optional line of lesson copy, in either language. */
const line = z.string().trim().max(300).nullable().optional();

export const createLessonStepSchema = z.object({
  topicId: z.string().uuid(),
  kind: z.enum(['intro', 'tap', 'sum', 'quiz']),
  promptEn: z.string().trim().min(1).max(300),
  promptMr: line,
  hintEn: line,
  hintMr: line,
  answerEn: line,
  answerMr: line,
  // A couple of emoji at most. Long enough for a flag or a family sequence.
  glyph: z.string().trim().max(16).nullable().optional(),
  imageUrl: z.string().url().nullable().optional(),
  imagePublicId: z.string().trim().max(255).nullable().optional(),
  order: positiveOrder,
}).strict();

export const updateLessonStepSchema = createLessonStepSchema.partial();
