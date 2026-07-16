import { z } from 'zod';

export const submitTestSchema = z
  .object({
    answers: z
      .array(
        z
          .object({
            questionId: z.string().uuid(),
            optionId: z.string().uuid(),
          })
          .strict(),
      )
      .min(1),
  })
  .strict();

export const setStandardSchema = z
  .object({
    standardId: z.string().uuid(),
  })
  .strict();
