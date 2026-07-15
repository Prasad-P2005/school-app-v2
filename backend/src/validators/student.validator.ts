import { z } from 'zod';

export const submitTestSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().uuid(),
        optionId: z.string().uuid(),
      }),
    )
    .min(0),
});

export const setStandardSchema = z.object({
  standardId: z.string().uuid(),
});
