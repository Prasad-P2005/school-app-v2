import { z } from 'zod';

export const createTestSchema = z.object({ chapterId: z.string().uuid(), title: z.string().trim().min(1).max(255) });
export const updateTestSchema = createTestSchema.partial();
