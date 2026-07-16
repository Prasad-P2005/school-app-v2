import { z } from 'zod';

export const createQuestionSchema = z.object({ testId: z.string().uuid(), question: z.string().trim().min(1), explanation: z.string().trim().optional().nullable() }).strict();
export const updateQuestionSchema = createQuestionSchema.partial();
