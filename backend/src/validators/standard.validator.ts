import { z } from 'zod';
import { positiveOrder } from './common.validators.js';

// `order` is server-managed: optional on create (auto-appended at the end
// when omitted) and never accepted on update, so a client cannot reshuffle
// existing content.
export const createStandardSchema = z
  .object({ name: z.string().trim().min(1).max(80), order: positiveOrder.optional() })
  .strict();
export const updateStandardSchema = createStandardSchema.omit({ order: true }).partial();
