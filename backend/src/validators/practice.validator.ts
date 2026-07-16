import { z } from 'zod';

export const createPracticeSchema = z.object({ chapterId: z.string().uuid(), title: z.string().trim().min(1).max(255), instructions: z.string().trim().optional().nullable() }).strict();
export const updatePracticeSchema = createPracticeSchema.partial();
