import { z } from 'zod';

const genderEnum = z.enum(['male', 'female', 'other']);
const relationshipEnum = z.enum(['father', 'mother', 'guardian']);
const dobString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD');

export const studentDetailsSchema = z
  .object({
    standardId: z.string().uuid(),
    fullName: z.string().trim().min(1).max(120),
    dob: dobString.nullish(),
    gender: genderEnum.nullish(),
    schoolName: z.string().trim().max(160).nullish(),
    section: z.string().trim().max(40).nullish(),
    rollNumber: z.string().trim().max(40).nullish(),
  })
  .strict();

export const parentDetailsSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    relationship: relationshipEnum,
    email: z.string().trim().email(),
    mobile: z.string().trim().min(7).max(20),
    altContact: z.string().trim().max(20).nullish(),
  })
  .strict();

export const onboardingSchema = z
  .object({ student: studentDetailsSchema, parent: parentDetailsSchema })
  .strict();

export const verifyOtpSchema = z.object({ code: z.string().regex(/^\d{6}$/) }).strict();
