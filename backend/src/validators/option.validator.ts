import { z } from 'zod';

export const createOptionSchema = z.object({ questionId: z.string().uuid(), optionText: z.string().trim().min(1), isCorrect: z.boolean().optional() }).strict();
export const updateOptionSchema = createOptionSchema.partial();
