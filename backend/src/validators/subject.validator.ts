import { z } from 'zod';
import { positiveOrder } from './common.validators.js';

// `order` is server-managed: optional on create (auto-appended at the end
// when omitted) and never accepted on update, so a client cannot reshuffle
// existing content.
export const createSubjectSchema = z
  .object({ standardId: z.string().uuid(), name: z.string().trim().min(1).max(120), order: positiveOrder.optional() })
  .strict();
export const updateSubjectSchema = createSubjectSchema.omit({ order: true }).partial();
