# Onboarding Wizard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a post-signup onboarding wizard (student details → parent details → parent-email OTP) that verifies the account before unlocking standard-gated content, with all details editable from Profile.

**Architecture:** Backend gains a `parent_details` table + extra `student_profiles` columns, an OTP subsystem (crypto helper + Resend mailer), onboarding endpoints, and a `requireVerified` guard on content routes. The frontend adds an `(onboarding)` route group with a locally-persisted draft (SecureStore/localStorage), a gate in `(tabs)/_layout` that routes by a backend-derived `nextStep`, and Profile edit screens reusing shared form components.

**Tech Stack:** Expo SDK 54 + expo-router; Better Auth (unchanged); Express 5 + Drizzle + Postgres; Zod; Resend; Node `crypto`; vitest (backend, new).

## Global Constraints

- **ESM imports:** backend uses `.js` extensions on relative imports (`import { x } from './y.js'`). Frontend uses `@/` path alias.
- **No git commands.** Do not commit, branch, or stage. Each task ends with a typecheck/run checkpoint instead.
- **Follow existing patterns:** repository → service → controller → route layering; `asyncHandler` wraps controllers; `AppError` subclasses for HTTP errors; `validateRequest({ body/params })` for validation; `sendSuccess(res, msg, data)` responses; `req.user.{id,email,role}` for the authed user.
- **Schema style:** compose `...timestamps` (and `...softDelete` where relevant) from `./shared.js`; snake_case column names, camelCase TS keys.
- **Frontend style:** light mode only; consume `constants/theme.ts` tokens (`Colors.light`, `Spacing`, `Fonts`, `FontSizes`, `Radius`); reuse `Input`, `Button`, `ThemedText`, `Card`, `Screen`, `Loading`, `ErrorView`; forms follow `app/(auth)/signup.tsx` (KeyboardAvoidingView + ScrollView + per-field error state + top error banner).
- **Storage:** reuse the SecureStore(native)/localStorage(web) pattern from `lib/auth.ts`; do NOT add `@react-native-async-storage/async-storage`.
- **OTP now = email** (to the parent's email) via Resend; UI shows a "verifying by mobile number soon" note. Delivery is behind a `Mailer` interface so the SMS swap is one file.
- **Backend commands** run in `backend/`; **frontend commands** run in `expo-app/`.

---

## Data shapes (canonical — referenced by many tasks)

```ts
// Onboarding step order: student → parent → otp → complete
type OnboardingStep = 'student' | 'parent' | 'otp' | 'complete';

// Request payloads
interface StudentDetailsInput {
  standardId: string;            // uuid
  fullName: string;
  dob?: string | null;           // 'YYYY-MM-DD'
  gender?: 'male' | 'female' | 'other' | null;
  schoolName?: string | null;
  section?: string | null;
  rollNumber?: string | null;
}
interface ParentDetailsInput {
  name: string;
  relationship: 'father' | 'mother' | 'guardian';
  email: string;
  mobile: string;
  altContact?: string | null;
}
interface OnboardingInput { student: StudentDetailsInput; parent: ParentDetailsInput; }

// getMe adds these to the existing StudentProfile:
interface ParentDetails {
  name: string; relationship: 'father'|'mother'|'guardian';
  email: string; mobile: string; altContact: string | null; verified: boolean;
}
interface Onboarding { nextStep: OnboardingStep; complete: boolean; }
// StudentProfile gains: fullName, dob, gender, schoolName, section, rollNumber (all nullable),
//                       parent: ParentDetails | null, onboarding: Onboarding
```

---

# PART A — BACKEND

## Task B1: Dependencies, env vars, and vitest

**Files:**
- Modify: `backend/package.json` (dependencies + scripts)
- Modify: `backend/src/config/env.ts` (new env vars)
- Create: `backend/vitest.config.ts`
- Modify: `backend/src/errors/app-error.ts` (add `TooManyRequestsError`)

**Interfaces:**
- Produces: `env.RESEND_API_KEY`, `env.RESEND_FROM_EMAIL`, `env.OTP_EXPIRY_MINUTES`, `env.OTP_MAX_ATTEMPTS`, `env.OTP_RESEND_COOLDOWN_SECONDS`; `TooManyRequestsError` (HTTP 429).

- [ ] **Step 1: Install runtime + test deps**

Run (in `backend/`):
```bash
npm install resend
npm install -D vitest
```
Expected: both added to `backend/package.json`; no peer-dep errors.

- [ ] **Step 2: Add a test script**

In `backend/package.json` `"scripts"`, add:
```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 3: Add vitest config**

Create `backend/vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
```

- [ ] **Step 4: Add env vars**

In `backend/src/config/env.ts`, add these fields to the `baseEnvSchema` object (alongside the existing keys):
```ts
    RESEND_API_KEY: z.string().optional(),
    RESEND_FROM_EMAIL: z.string().email().optional(),
    OTP_EXPIRY_MINUTES: z.coerce.number().int().positive().default(10),
    OTP_MAX_ATTEMPTS: z.coerce.number().int().positive().default(5),
    OTP_RESEND_COOLDOWN_SECONDS: z.coerce.number().int().positive().default(60),
```

- [ ] **Step 5: Add the 429 error class**

In `backend/src/errors/app-error.ts`, add after `ConflictError`:
```ts
export class TooManyRequestsError extends AppError {
  constructor(message = 'Too many requests', errors: unknown[] = []) {
    super(message, 429, errors);
  }
}
```

- [ ] **Step 6: Typecheck**

Run (in `backend/`): `npm run typecheck`
Expected: PASS (no type errors).

---

## Task B2: Schema — parent_details table + student_profiles columns + migration

**Files:**
- Create: `backend/src/db/schema/parent-details.ts`
- Modify: `backend/src/db/schema/student-profiles.ts`
- Modify: `backend/src/db/schema/index.ts`

**Interfaces:**
- Produces: `parentDetails` table export; new nullable columns on `studentProfiles` (`fullName`, `dob`, `gender`, `schoolName`, `section`, `rollNumber`).

- [ ] **Step 1: Add student detail columns**

In `backend/src/db/schema/student-profiles.ts`, update the import and add columns:
```ts
import { date, pgTable, text, uuid } from 'drizzle-orm/pg-core';

import { user } from './auth.js';
import { standards } from './standards.js';
import { timestamps } from './shared.js';

export const studentProfiles = pgTable('student_profiles', {
  userId: text('user_id')
    .primaryKey()
    .references(() => user.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  standardId: uuid('standard_id')
    .notNull()
    .references(() => standards.id, { onDelete: 'restrict', onUpdate: 'cascade' }),
  fullName: text('full_name'),
  dob: date('dob'),
  gender: text('gender'),
  schoolName: text('school_name'),
  section: text('section'),
  rollNumber: text('roll_number'),
  ...timestamps,
});
```

- [ ] **Step 2: Create parent_details schema**

Create `backend/src/db/schema/parent-details.ts`:
```ts
import { integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

import { user } from './auth.js';
import { timestamps } from './shared.js';

/**
 * Parent/guardian details captured during onboarding, plus the email-OTP
 * verification state. One row per user. `verifiedAt` being non-null is the
 * account's "verified" signal that unlocks content. OTP is currently emailed;
 * the same columns will back the SMS OTP switch.
 */
export const parentDetails = pgTable('parent_details', {
  userId: text('user_id')
    .primaryKey()
    .references(() => user.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  name: text('name').notNull(),
  relationship: text('relationship').notNull(),
  email: text('email').notNull(),
  mobile: text('mobile').notNull(),
  altContact: text('alt_contact'),
  otpCodeHash: text('otp_code_hash'),
  otpSalt: text('otp_salt'),
  otpExpiresAt: timestamp('otp_expires_at', { withTimezone: true }),
  otpAttempts: integer('otp_attempts').notNull().default(0),
  otpLastSentAt: timestamp('otp_last_sent_at', { withTimezone: true }),
  verifiedAt: timestamp('verified_at', { withTimezone: true }),
  ...timestamps,
});
```

- [ ] **Step 3: Re-export the new table**

In `backend/src/db/schema/index.ts`, add:
```ts
export * from './parent-details.js';
```

- [ ] **Step 4: Generate the migration**

Run (in `backend/`): `npm run db:generate`
Expected: a new SQL migration file appears under `backend/src/db/migrations/` that CREATEs `parent_details` and ALTERs `student_profiles` to add the 6 nullable columns.

- [ ] **Step 5: Apply the migration**

Run (in `backend/`): `npm run db:migrate`
Expected: migration applies without error against the local dev DB (port 5433).

- [ ] **Step 6: Typecheck**

Run (in `backend/`): `npm run typecheck`
Expected: PASS.

---

## Task B3: OTP crypto helper (TDD)

**Files:**
- Create: `backend/src/utils/otp.ts`
- Test: `backend/src/utils/otp.test.ts`

**Interfaces:**
- Produces: `generateOtpCode(): string`, `makeSalt(): string`, `hashOtp(code, salt): string`, `verifyOtp(code, salt, expectedHash): boolean`.

- [ ] **Step 1: Write the failing test**

Create `backend/src/utils/otp.test.ts`:
```ts
import { describe, expect, it } from 'vitest';

import { generateOtpCode, hashOtp, makeSalt, verifyOtp } from './otp.js';

describe('otp helper', () => {
  it('generates a 6-digit numeric code', () => {
    for (let i = 0; i < 50; i += 1) {
      expect(generateOtpCode()).toMatch(/^\d{6}$/);
    }
  });

  it('hashes deterministically for the same code + salt', () => {
    const salt = makeSalt();
    expect(hashOtp('123456', salt)).toBe(hashOtp('123456', salt));
  });

  it('produces different hashes for different salts', () => {
    expect(hashOtp('123456', makeSalt())).not.toBe(hashOtp('123456', makeSalt()));
  });

  it('verifies a correct code and rejects a wrong one', () => {
    const salt = makeSalt();
    const hash = hashOtp('654321', salt);
    expect(verifyOtp('654321', salt, hash)).toBe(true);
    expect(verifyOtp('000000', salt, hash)).toBe(false);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run (in `backend/`): `npm run test`
Expected: FAIL — cannot resolve `./otp.js` / functions not defined.

- [ ] **Step 3: Implement the helper**

Create `backend/src/utils/otp.ts`:
```ts
import { randomBytes, randomInt, scryptSync, timingSafeEqual } from 'node:crypto';

/** A 6-digit, zero-padded numeric OTP (e.g. "004271"). */
export function generateOtpCode(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, '0');
}

/** Random per-code salt (hex). */
export function makeSalt(): string {
  return randomBytes(16).toString('hex');
}

/** Deterministic scrypt hash (hex) of a code under a salt. */
export function hashOtp(code: string, salt: string): string {
  return scryptSync(code, salt, 32).toString('hex');
}

/** Constant-time comparison of a candidate code against a stored hash. */
export function verifyOtp(code: string, salt: string, expectedHash: string): boolean {
  const actual = Buffer.from(hashOtp(code, salt), 'hex');
  const expected = Buffer.from(expectedHash, 'hex');
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run (in `backend/`): `npm run test`
Expected: PASS (4 tests).

---

## Task B4: Mailer module (Resend + dev console fallback)

**Files:**
- Create: `backend/src/services/mailer.ts`
- Create: `backend/src/utils/mask.ts`

**Interfaces:**
- Consumes: `env.RESEND_API_KEY`, `env.RESEND_FROM_EMAIL`, `env.OTP_EXPIRY_MINUTES`.
- Produces: `getMailer(): Mailer` where `Mailer = { sendOtp(to: string, code: string): Promise<void> }`; `maskEmail(email: string): string`.

- [ ] **Step 1: Add the email mask util**

Create `backend/src/utils/mask.ts`:
```ts
/** Masks an email for safe echo back to the client, e.g. "pa***@gmail.com". */
export function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain) return '***';
  const head = local.slice(0, 2);
  return `${head}${'*'.repeat(Math.max(1, local.length - 2))}@${domain}`;
}
```

- [ ] **Step 2: Implement the mailer**

Create `backend/src/services/mailer.ts`:
```ts
import { Resend } from 'resend';

import { env } from '../config/env.js';

export interface Mailer {
  sendOtp(to: string, code: string): Promise<void>;
}

class ResendMailer implements Mailer {
  private readonly client: Resend;

  constructor(apiKey: string, private readonly from: string) {
    this.client = new Resend(apiKey);
  }

  async sendOtp(to: string, code: string): Promise<void> {
    const { error } = await this.client.emails.send({
      from: this.from,
      to,
      subject: 'Your verification code',
      text: `Your verification code is ${code}. It expires in ${env.OTP_EXPIRY_MINUTES} minutes.`,
    });
    if (error) {
      throw new Error(`Failed to send OTP email: ${error.message}`);
    }
  }
}

/** Dev fallback: no Resend key configured, so log the code instead of sending. */
class ConsoleMailer implements Mailer {
  async sendOtp(to: string, code: string): Promise<void> {
    // eslint-disable-next-line no-console
    console.log(`[OTP] (dev) code for ${to}: ${code}`);
  }
}

export function getMailer(): Mailer {
  if (env.RESEND_API_KEY && env.RESEND_FROM_EMAIL) {
    return new ResendMailer(env.RESEND_API_KEY, env.RESEND_FROM_EMAIL);
  }
  return new ConsoleMailer();
}
```

- [ ] **Step 3: Typecheck**

Run (in `backend/`): `npm run typecheck`
Expected: PASS.

---

## Task B5: Repositories — parentRepository + findMe extension

**Files:**
- Create: `backend/src/repositories/parent.repository.ts`
- Modify: `backend/src/repositories/student.repository.ts` (extend `findMe`, add `upsertProfileDetails`)

**Interfaces:**
- Produces:
  - `parentRepository.find(userId)` → row | undefined
  - `parentRepository.upsert(userId, { name, relationship, email, mobile, altContact })` → void
  - `parentRepository.update(userId, { name, relationship, email, mobile, altContact })` → void
  - `parentRepository.setOtp(userId, { hash, salt, expiresAt, lastSentAt })` → void (resets `otpAttempts` to 0)
  - `parentRepository.incrementAttempts(userId)` → void
  - `parentRepository.markVerified(userId)` → void (sets `verifiedAt`, clears otp fields)
  - `parentRepository.isVerified(userId)` → boolean
  - `studentRepository.upsertProfileDetails(userId, StudentDetailsInput)` → void
  - `studentRepository.findMe(userId)` now also selects the new student columns + parent columns.

- [ ] **Step 1: Create the parent repository**

Create `backend/src/repositories/parent.repository.ts`:
```ts
import { eq, sql } from 'drizzle-orm';

import { db } from '../db/index.js';
import { parentDetails } from '../db/schema/index.js';

interface ParentInput {
  name: string;
  relationship: string;
  email: string;
  mobile: string;
  altContact?: string | null;
}

export const parentRepository = {
  async find(userId: string) {
    const [row] = await db.select().from(parentDetails).where(eq(parentDetails.userId, userId)).limit(1);
    return row;
  },

  async upsert(userId: string, data: ParentInput): Promise<void> {
    await db
      .insert(parentDetails)
      .values({
        userId,
        name: data.name,
        relationship: data.relationship,
        email: data.email,
        mobile: data.mobile,
        altContact: data.altContact ?? null,
      })
      .onConflictDoUpdate({
        target: parentDetails.userId,
        set: {
          name: data.name,
          relationship: data.relationship,
          email: data.email,
          mobile: data.mobile,
          altContact: data.altContact ?? null,
          updatedAt: sql`now()`,
        },
      });
  },

  async update(userId: string, data: ParentInput): Promise<void> {
    await db
      .update(parentDetails)
      .set({
        name: data.name,
        relationship: data.relationship,
        email: data.email,
        mobile: data.mobile,
        altContact: data.altContact ?? null,
        updatedAt: sql`now()`,
      })
      .where(eq(parentDetails.userId, userId));
  },

  async setOtp(
    userId: string,
    otp: { hash: string; salt: string; expiresAt: Date; lastSentAt: Date },
  ): Promise<void> {
    await db
      .update(parentDetails)
      .set({
        otpCodeHash: otp.hash,
        otpSalt: otp.salt,
        otpExpiresAt: otp.expiresAt,
        otpLastSentAt: otp.lastSentAt,
        otpAttempts: 0,
        updatedAt: sql`now()`,
      })
      .where(eq(parentDetails.userId, userId));
  },

  async incrementAttempts(userId: string): Promise<void> {
    await db
      .update(parentDetails)
      .set({ otpAttempts: sql`${parentDetails.otpAttempts} + 1`, updatedAt: sql`now()` })
      .where(eq(parentDetails.userId, userId));
  },

  async markVerified(userId: string): Promise<void> {
    await db
      .update(parentDetails)
      .set({
        verifiedAt: sql`now()`,
        otpCodeHash: null,
        otpSalt: null,
        otpExpiresAt: null,
        otpAttempts: 0,
        updatedAt: sql`now()`,
      })
      .where(eq(parentDetails.userId, userId));
  },

  async isVerified(userId: string): Promise<boolean> {
    const [row] = await db
      .select({ verifiedAt: parentDetails.verifiedAt })
      .from(parentDetails)
      .where(eq(parentDetails.userId, userId))
      .limit(1);
    return Boolean(row?.verifiedAt);
  },
};
```

- [ ] **Step 2: Extend `findMe` and add `upsertProfileDetails`**

In `backend/src/repositories/student.repository.ts`:

(a) Add `parentDetails` to the schema import:
```ts
import { chapters, options, parentDetails, practices, questions, standards, studentProfiles, subjects, tests, topicImages, topics, user } from '../db/schema/index.js';
```
(b) Ensure `sql` is imported from `drizzle-orm` (add if missing):
```ts
import { and, asc, eq, inArray, isNull, sql } from 'drizzle-orm';
```
(c) Replace the `findMe` select/joins with the extended version:
```ts
  async findMe(userId: string) {
    const [me] = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
        standardId: studentProfiles.standardId,
        standardName: standards.name,
        standardOrder: standards.order,
        fullName: studentProfiles.fullName,
        dob: studentProfiles.dob,
        gender: studentProfiles.gender,
        schoolName: studentProfiles.schoolName,
        section: studentProfiles.section,
        rollNumber: studentProfiles.rollNumber,
        parentUserId: parentDetails.userId,
        parentName: parentDetails.name,
        parentRelationship: parentDetails.relationship,
        parentEmail: parentDetails.email,
        parentMobile: parentDetails.mobile,
        parentAltContact: parentDetails.altContact,
        parentVerifiedAt: parentDetails.verifiedAt,
      })
      .from(user)
      .leftJoin(studentProfiles, eq(studentProfiles.userId, user.id))
      .leftJoin(standards, and(eq(standards.id, studentProfiles.standardId), isNull(standards.deletedAt)))
      .leftJoin(parentDetails, eq(parentDetails.userId, user.id))
      .where(eq(user.id, userId))
      .limit(1);
    return me;
  },
```
(d) Add an upsert for student detail fields (place near the existing `upsertMyStandard`):
```ts
  async upsertProfileDetails(
    userId: string,
    data: {
      standardId: string;
      fullName: string;
      dob?: string | null;
      gender?: string | null;
      schoolName?: string | null;
      section?: string | null;
      rollNumber?: string | null;
    },
  ): Promise<void> {
    await db
      .insert(studentProfiles)
      .values({
        userId,
        standardId: data.standardId,
        fullName: data.fullName,
        dob: data.dob ?? null,
        gender: data.gender ?? null,
        schoolName: data.schoolName ?? null,
        section: data.section ?? null,
        rollNumber: data.rollNumber ?? null,
      })
      .onConflictDoUpdate({
        target: studentProfiles.userId,
        set: {
          standardId: data.standardId,
          fullName: data.fullName,
          dob: data.dob ?? null,
          gender: data.gender ?? null,
          schoolName: data.schoolName ?? null,
          section: data.section ?? null,
          rollNumber: data.rollNumber ?? null,
          updatedAt: sql`now()`,
        },
      });
  },
```

- [ ] **Step 3: Typecheck**

Run (in `backend/`): `npm run typecheck`
Expected: PASS.

---

## Task B6: Validators + onboarding service

**Files:**
- Create: `backend/src/validators/onboarding.validator.ts`
- Create: `backend/src/services/onboarding.service.ts`
- Modify: `backend/src/services/student.service.ts` (extend `getMe` to include onboarding + parent)

**Interfaces:**
- Consumes: `parentRepository.*`, `studentRepository.upsertProfileDetails/findMe/findStandard`, `otp` helper, `getMailer`, `maskEmail`, env OTP settings, `TooManyRequestsError`, `ValidationError`, `NotFoundError`.
- Produces:
  - Zod schemas: `onboardingSchema`, `studentDetailsSchema`, `parentDetailsSchema`, `verifyOtpSchema`.
  - `onboardingService.saveOnboarding(userId, OnboardingInput)` → getMe result
  - `onboardingService.sendOtp(userId)` → `{ sentTo: string; devCode?: string }`
  - `onboardingService.verifyOtp(userId, code)` → `{ verified: true }`
  - `onboardingService.updateStudentDetails(userId, StudentDetailsInput)` → getMe result
  - `onboardingService.updateParentDetails(userId, ParentDetailsInput)` → getMe result
  - `studentService.getMe(userId)` now returns the extended shape with `parent` and `onboarding`.

- [ ] **Step 1: Validators**

Create `backend/src/validators/onboarding.validator.ts`:
```ts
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
```

- [ ] **Step 2: Onboarding service**

Create `backend/src/services/onboarding.service.ts`:
```ts
import { env } from '../config/env.js';
import { NotFoundError, TooManyRequestsError, ValidationError } from '../errors/app-error.js';
import { parentRepository } from '../repositories/parent.repository.js';
import { studentRepository } from '../repositories/student.repository.js';
import { getMailer } from './mailer.js';
import { studentService } from './student.service.js';
import { generateOtpCode, hashOtp, makeSalt, verifyOtp } from '../utils/otp.js';
import { maskEmail } from '../utils/mask.js';
import type { z } from 'zod';
import type { onboardingSchema, parentDetailsSchema, studentDetailsSchema } from '../validators/onboarding.validator.js';

type OnboardingInput = z.infer<typeof onboardingSchema>;
type StudentDetailsInput = z.infer<typeof studentDetailsSchema>;
type ParentDetailsInput = z.infer<typeof parentDetailsSchema>;

const mailer = getMailer();

async function assertStandardExists(standardId: string): Promise<void> {
  const standard = await studentRepository.findStandard(standardId);
  if (!standard) throw new NotFoundError('Standard not found');
}

export const onboardingService = {
  async saveOnboarding(userId: string, input: OnboardingInput) {
    await assertStandardExists(input.student.standardId);
    await studentRepository.upsertProfileDetails(userId, input.student);
    await parentRepository.upsert(userId, input.parent);
    return studentService.getMe(userId);
  },

  async sendOtp(userId: string): Promise<{ sentTo: string; devCode?: string }> {
    const parent = await parentRepository.find(userId);
    if (!parent) throw new ValidationError('Add parent details before requesting a code');
    if (parent.verifiedAt) throw new ValidationError('This account is already verified');

    if (parent.otpLastSentAt) {
      const elapsedMs = Date.now() - parent.otpLastSentAt.getTime();
      const cooldownMs = env.OTP_RESEND_COOLDOWN_SECONDS * 1000;
      if (elapsedMs < cooldownMs) {
        const wait = Math.ceil((cooldownMs - elapsedMs) / 1000);
        throw new TooManyRequestsError(`Please wait ${wait}s before requesting another code`);
      }
    }

    const code = generateOtpCode();
    const salt = makeSalt();
    const expiresAt = new Date(Date.now() + env.OTP_EXPIRY_MINUTES * 60 * 1000);
    await parentRepository.setOtp(userId, { hash: hashOtp(code, salt), salt, expiresAt, lastSentAt: new Date() });
    await mailer.sendOtp(parent.email, code);

    return {
      sentTo: maskEmail(parent.email),
      devCode: env.NODE_ENV === 'production' ? undefined : code,
    };
  },

  async verifyOtp(userId: string, code: string): Promise<{ verified: true }> {
    const parent = await parentRepository.find(userId);
    if (!parent || !parent.otpCodeHash || !parent.otpSalt || !parent.otpExpiresAt) {
      throw new ValidationError('Request a code first');
    }
    if (Date.now() > parent.otpExpiresAt.getTime()) {
      throw new ValidationError('That code has expired. Request a new one.');
    }
    if (parent.otpAttempts >= env.OTP_MAX_ATTEMPTS) {
      throw new ValidationError('Too many attempts. Request a new code.');
    }
    if (!verifyOtp(code, parent.otpSalt, parent.otpCodeHash)) {
      await parentRepository.incrementAttempts(userId);
      throw new ValidationError('Incorrect code');
    }
    await parentRepository.markVerified(userId);
    return { verified: true };
  },

  async updateStudentDetails(userId: string, input: StudentDetailsInput) {
    await assertStandardExists(input.standardId);
    await studentRepository.upsertProfileDetails(userId, input);
    return studentService.getMe(userId);
  },

  async updateParentDetails(userId: string, input: ParentDetailsInput) {
    const existing = await parentRepository.find(userId);
    if (!existing) throw new NotFoundError('Parent details not found');
    await parentRepository.update(userId, input);
    return studentService.getMe(userId);
  },
};
```

Note (documented decision): editing the parent email via `updateParentDetails` does NOT reset `verifiedAt` — an established, verified user is never re-locked out of content for changing contact info. Re-verifying a changed email is a deliberate future enhancement, not part of this plan.

- [ ] **Step 3: Extend `studentService.getMe` with parent + onboarding**

In `backend/src/services/student.service.ts`, replace the `getMe` method with:
```ts
  async getMe(userId: string) {
    const me = await studentRepository.findMe(userId);
    if (!me) throw new NotFoundError('User not found');

    const parent = me.parentUserId
      ? {
          name: me.parentName,
          relationship: me.parentRelationship,
          email: me.parentEmail,
          mobile: me.parentMobile,
          altContact: me.parentAltContact,
          verified: Boolean(me.parentVerifiedAt),
        }
      : null;

    let nextStep: 'student' | 'parent' | 'otp' | 'complete';
    if (!me.standardId) nextStep = 'student';
    else if (!parent) nextStep = 'parent';
    else if (!parent.verified) nextStep = 'otp';
    else nextStep = 'complete';

    return {
      id: me.id,
      name: me.name,
      email: me.email,
      image: me.image,
      emailVerified: me.emailVerified,
      createdAt: me.createdAt,
      standardId: me.standardId,
      standardName: me.standardName,
      standardOrder: me.standardOrder,
      fullName: me.fullName,
      dob: me.dob,
      gender: me.gender,
      schoolName: me.schoolName,
      section: me.section,
      rollNumber: me.rollNumber,
      parent,
      onboarding: { nextStep, complete: nextStep === 'complete' },
    };
  },
```

- [ ] **Step 4: Typecheck**

Run (in `backend/`): `npm run typecheck`
Expected: PASS.

---

## Task B7: Controllers, routes, and content gating

**Files:**
- Create: `backend/src/controllers/onboarding.controller.ts`
- Create: `backend/src/middlewares/require-verified.middleware.ts`
- Modify: `backend/src/routes/student.routes.ts`

**Interfaces:**
- Consumes: `onboardingService.*`, `parentRepository.isVerified`, `requireAuth`, `validateRequest`, the onboarding validators.
- Produces: `POST /me/onboarding`, `POST /me/parent/otp/send`, `POST /me/parent/otp/verify`, `PATCH /me/profile`, `PATCH /me/parent`; `requireVerified` guard on content routes.

- [ ] **Step 1: Controller**

Create `backend/src/controllers/onboarding.controller.ts`:
```ts
import type { Request, Response } from 'express';

import { UnauthorizedError } from '../errors/app-error.js';
import { onboardingService } from '../services/onboarding.service.js';
import { asyncHandler } from '../utils/async-handler.js';
import { sendSuccess } from '../utils/response.js';

export const saveOnboarding = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  const data = await onboardingService.saveOnboarding(req.user.id, req.body);
  sendSuccess(res, 'Onboarding saved', data);
});

export const sendOtp = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  const data = await onboardingService.sendOtp(req.user.id);
  sendSuccess(res, 'Verification code sent', data);
});

export const verifyOtp = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  const data = await onboardingService.verifyOtp(req.user.id, req.body.code);
  sendSuccess(res, 'Account verified', data);
});

export const updateStudentDetails = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  const data = await onboardingService.updateStudentDetails(req.user.id, req.body);
  sendSuccess(res, 'Student details updated', data);
});

export const updateParentDetails = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  const data = await onboardingService.updateParentDetails(req.user.id, req.body);
  sendSuccess(res, 'Parent details updated', data);
});
```

- [ ] **Step 2: `requireVerified` middleware**

Create `backend/src/middlewares/require-verified.middleware.ts`:
```ts
import type { NextFunction, Request, Response } from 'express';

import { ForbiddenError, UnauthorizedError } from '../errors/app-error.js';
import { parentRepository } from '../repositories/parent.repository.js';
import { asyncHandler } from '../utils/async-handler.js';

/**
 * Blocks content routes until onboarding is complete (parent email verified).
 * Returns 403 so the client can route the student back into the wizard.
 */
export const requireVerified = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) throw new UnauthorizedError('Authentication required');
    const verified = await parentRepository.isVerified(req.user.id);
    if (!verified) throw new ForbiddenError('Complete onboarding to access content');
    next();
  },
);
```

- [ ] **Step 3: Wire routes + gating**

Replace `backend/src/routes/student.routes.ts` with:
```ts
import { Router } from 'express';

import { requireAuth } from '../middlewares/require-auth.middleware.js';
import { requireVerified } from '../middlewares/require-verified.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { idParamsSchema } from '../validators/common.validators.js';
import { setStandardSchema, submitTestSchema } from '../validators/student.validator.js';
import {
  onboardingSchema,
  parentDetailsSchema,
  studentDetailsSchema,
  verifyOtpSchema,
} from '../validators/onboarding.validator.js';
import * as studentController from '../controllers/student.controller.js';
import * as onboardingController from '../controllers/onboarding.controller.js';

const router = Router();

// Every student endpoint requires an authenticated Better Auth session.
router.use(requireAuth);

// --- Onboarding + profile (reachable BEFORE verification) ---
router.get('/me', studentController.getMe);
router.post('/me/standard', validateRequest({ body: setStandardSchema }), studentController.setMyStandard);
router.post('/me/onboarding', validateRequest({ body: onboardingSchema }), onboardingController.saveOnboarding);
router.post('/me/parent/otp/send', onboardingController.sendOtp);
router.post('/me/parent/otp/verify', validateRequest({ body: verifyOtpSchema }), onboardingController.verifyOtp);
router.patch('/me/profile', validateRequest({ body: studentDetailsSchema }), onboardingController.updateStudentDetails);
router.patch('/me/parent', validateRequest({ body: parentDetailsSchema }), onboardingController.updateParentDetails);

// Standards list is needed during onboarding, so it stays ungated.
router.get('/standards', studentController.listStandards);

// --- Content (gated: requires a verified account) ---
router.get('/standards/:id/subjects', requireVerified, validateRequest({ params: idParamsSchema }), studentController.listSubjects);
router.get('/subjects/:id/chapters', requireVerified, validateRequest({ params: idParamsSchema }), studentController.listChapters);
router.get('/chapters/:id', requireVerified, validateRequest({ params: idParamsSchema }), studentController.getChapterDetail);
router.get('/topics/:id', requireVerified, validateRequest({ params: idParamsSchema }), studentController.getTopicDetail);
router.get('/tests/:id', requireVerified, validateRequest({ params: idParamsSchema }), studentController.getTestDetail);
router.post('/tests/:id/submit', requireVerified, validateRequest({ params: idParamsSchema, body: submitTestSchema }), studentController.submitTest);
router.get('/practices/:id', requireVerified, validateRequest({ params: idParamsSchema }), studentController.getPracticeDetail);

export default router;
```

- [ ] **Step 4: Typecheck**

Run (in `backend/`): `npm run typecheck`
Expected: PASS.

- [ ] **Step 5: Runtime smoke test**

Run (in `backend/`): `npm run dev`, then in another shell exercise the flow with a valid session bearer token `$T`:
```bash
# Before onboarding: content is blocked
curl -s -H "Authorization: Bearer $T" http://localhost:4000/api/student/standards/<sid>/subjects
# Expected: HTTP 403, message "Complete onboarding to access content"

# Save onboarding
curl -s -X POST -H "Authorization: Bearer $T" -H "Content-Type: application/json" \
  -d '{"student":{"standardId":"<sid>","fullName":"Test Kid"},"parent":{"name":"Mom","relationship":"mother","email":"you@example.com","mobile":"9999999999"}}' \
  http://localhost:4000/api/student/me/onboarding
# Expected: 200, data.onboarding.nextStep == "otp"

# Send + read code from server console (dev), then verify
curl -s -X POST -H "Authorization: Bearer $T" http://localhost:4000/api/student/me/parent/otp/send
curl -s -X POST -H "Authorization: Bearer $T" -H "Content-Type: application/json" \
  -d '{"code":"<code-from-console>"}' http://localhost:4000/api/student/me/parent/otp/verify
# Expected: 200 verified. Re-hitting the subjects endpoint now returns 200.
```
Expected: matches the comments above.

---

# PART B — FRONTEND

## Task F1: Types + API client methods

**Files:**
- Modify: `expo-app/lib/types.ts`
- Modify: `expo-app/lib/api.ts`

**Interfaces:**
- Produces: extended `StudentProfile`; `OnboardingStep`, `ParentDetails`, `Onboarding`, `StudentDetailsInput`, `ParentDetailsInput`, `OnboardingInput` types; `api.saveOnboarding`, `api.sendParentOtp`, `api.verifyParentOtp`, `api.updateStudentDetails`, `api.updateParentDetails`.

- [ ] **Step 1: Extend types**

In `expo-app/lib/types.ts`, replace the `StudentProfile` interface and add the new types:
```ts
export type OnboardingStep = 'student' | 'parent' | 'otp' | 'complete';

export interface ParentDetails {
  name: string;
  relationship: 'father' | 'mother' | 'guardian';
  email: string;
  mobile: string;
  altContact: string | null;
  verified: boolean;
}

export interface Onboarding {
  nextStep: OnboardingStep;
  complete: boolean;
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  image: string | null;
  emailVerified: boolean;
  createdAt: string;
  standardId: string | null;
  standardName: string | null;
  standardOrder: number | null;
  fullName: string | null;
  dob: string | null;
  gender: 'male' | 'female' | 'other' | null;
  schoolName: string | null;
  section: string | null;
  rollNumber: string | null;
  parent: ParentDetails | null;
  onboarding: Onboarding;
}

export interface StudentDetailsInput {
  standardId: string;
  fullName: string;
  dob?: string | null;
  gender?: 'male' | 'female' | 'other' | null;
  schoolName?: string | null;
  section?: string | null;
  rollNumber?: string | null;
}

export interface ParentDetailsInput {
  name: string;
  relationship: 'father' | 'mother' | 'guardian';
  email: string;
  mobile: string;
  altContact?: string | null;
}

export interface OnboardingInput {
  student: StudentDetailsInput;
  parent: ParentDetailsInput;
}
```

- [ ] **Step 2: Add API methods**

In `expo-app/lib/api.ts`:

(a) Extend the type import to include the new types:
```ts
import type {
  AnswerInput,
  ChapterDetail,
  ChapterSummary,
  OnboardingInput,
  ParentDetailsInput,
  PracticeDetail,
  Standard,
  StudentDetailsInput,
  StudentProfile,
  Subject,
  TestDetail,
  TestSubmission,
  TopicDetail,
} from './types';
```
(b) Add these methods to the `api` object (after `setMyStandard`):
```ts
  saveOnboarding: (payload: OnboardingInput, opts?: RequestOptions) =>
    request<StudentProfile>('/api/student/me/onboarding', {
      ...opts,
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  sendParentOtp: (opts?: RequestOptions) =>
    request<{ sentTo: string; devCode?: string }>('/api/student/me/parent/otp/send', {
      ...opts,
      method: 'POST',
    }),

  verifyParentOtp: (code: string, opts?: RequestOptions) =>
    request<{ verified: true }>('/api/student/me/parent/otp/verify', {
      ...opts,
      method: 'POST',
      body: JSON.stringify({ code }),
    }),

  updateStudentDetails: (payload: StudentDetailsInput, opts?: RequestOptions) =>
    request<StudentProfile>('/api/student/me/profile', {
      ...opts,
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  updateParentDetails: (payload: ParentDetailsInput, opts?: RequestOptions) =>
    request<StudentProfile>('/api/student/me/parent', {
      ...opts,
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
```

- [ ] **Step 3: Typecheck**

Run (in `expo-app/`): `npx tsc --noEmit`
Expected: PASS.

---

## Task F2: Onboarding draft storage + step resolver

**Files:**
- Create: `expo-app/lib/onboarding-draft.ts`

**Interfaces:**
- Consumes: `StudentDetailsInput`, `ParentDetailsInput`, `StudentProfile` types.
- Produces: `OnboardingDraft`, `loadDraft()`, `saveDraft(draft)`, `clearDraft()`, `resolveStartStep(me, draft): Exclude<OnboardingStep,'complete'>`, `STEP_ROUTES`.

- [ ] **Step 1: Implement the draft module**

Create `expo-app/lib/onboarding-draft.ts`:
```ts
import * as SecureStore from 'expo-secure-store';

import type { OnboardingStep, ParentDetailsInput, StudentDetailsInput, StudentProfile } from './types';

const DRAFT_KEY = 'studentapp.onboarding_draft';
const webStorage = typeof globalThis.localStorage === 'undefined' ? null : globalThis.localStorage;

export interface OnboardingDraft {
  student: Partial<StudentDetailsInput>;
  parent: Partial<ParentDetailsInput>;
}

/** Route for each pre-complete onboarding step. */
export const STEP_ROUTES: Record<Exclude<OnboardingStep, 'complete'>, string> = {
  student: '/(onboarding)/student-details',
  parent: '/(onboarding)/parent-details',
  otp: '/(onboarding)/verify-otp',
};

function readRaw(): string | null {
  try {
    return webStorage ? webStorage.getItem(DRAFT_KEY) : SecureStore.getItem(DRAFT_KEY);
  } catch {
    return null;
  }
}

export function loadDraft(): OnboardingDraft {
  const raw = readRaw();
  if (!raw) return { student: {}, parent: {} };
  try {
    const parsed = JSON.parse(raw) as OnboardingDraft;
    return { student: parsed.student ?? {}, parent: parsed.parent ?? {} };
  } catch {
    return { student: {}, parent: {} };
  }
}

export function saveDraft(draft: OnboardingDraft): void {
  try {
    const value = JSON.stringify(draft);
    if (webStorage) webStorage.setItem(DRAFT_KEY, value);
    else SecureStore.setItem(DRAFT_KEY, value);
  } catch {
    // Best-effort; the wizard still works from in-memory state this session.
  }
}

export function clearDraft(): void {
  try {
    if (webStorage) webStorage.removeItem(DRAFT_KEY);
    else void SecureStore.deleteItemAsync(DRAFT_KEY);
  } catch {
    // Ignore cleanup failures.
  }
}

/**
 * Where to resume the wizard. The backend is authoritative once data is
 * committed (parent/otp/complete). Before commit (backend says 'student'),
 * fall back to the local draft so a half-filled wizard resumes correctly.
 */
export function resolveStartStep(
  me: StudentProfile,
  draft: OnboardingDraft,
): Exclude<OnboardingStep, 'complete'> {
  const backend = me.onboarding.nextStep;
  if (backend === 'parent' || backend === 'otp') return backend;
  if (backend === 'complete') return 'otp'; // caller checks `complete` first; defensive only
  const studentDone = Boolean(draft.student.standardId && draft.student.fullName?.trim());
  return studentDone ? 'parent' : 'student';
}
```

- [ ] **Step 2: Typecheck**

Run (in `expo-app/`): `npx tsc --noEmit`
Expected: PASS.

---

## Task F3: Shared selectable chip + form components

**Files:**
- Create: `expo-app/components/ui/chip-select.tsx`
- Create: `expo-app/components/onboarding/student-details-form.tsx`
- Create: `expo-app/components/onboarding/parent-details-form.tsx`

**Interfaces:**
- Produces:
  - `ChipSelect<T extends string>({ options, value, onChange })`
  - `StudentDetailsForm({ standards, initial?, submitLabel, loading?, onSubmit })` → calls `onSubmit(StudentDetailsInput)`
  - `ParentDetailsForm({ initial?, submitLabel, loading?, onSubmit })` → calls `onSubmit(ParentDetailsInput)`

- [ ] **Step 1: ChipSelect**

Create `expo-app/components/ui/chip-select.tsx`:
```tsx
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

export interface ChipOption<T extends string> {
  label: string;
  value: T;
}

interface ChipSelectProps<T extends string> {
  options: ChipOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
}

export function ChipSelect<T extends string>({ options, value, onChange }: ChipSelectProps<T>) {
  const surface = useThemeColor({}, 'surface');
  const tint = useThemeColor({}, 'tint');
  const onTint = useThemeColor({}, 'onTint');
  const text = useThemeColor({}, 'text');

  return (
    <View style={styles.row}>
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            style={[styles.chip, { backgroundColor: selected ? tint : surface }]}>
            <ThemedText style={[styles.chipText, { color: selected ? onTint : text }]}>
              {opt.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
  },
  chipText: {
    fontFamily: Fonts.medium,
  },
});
```

- [ ] **Step 2: StudentDetailsForm**

Create `expo-app/components/onboarding/student-details-form.tsx`:
```tsx
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { ChipSelect } from '@/components/ui/chip-select';
import { Input } from '@/components/ui/input';
import { Spacing } from '@/constants/theme';
import type { Standard, StudentDetailsInput } from '@/lib/types';

interface Props {
  standards: Standard[];
  initial?: Partial<StudentDetailsInput>;
  submitLabel: string;
  loading?: boolean;
  onSubmit: (values: StudentDetailsInput) => void;
}

type Errors = { standardId?: string; fullName?: string };

const GENDERS = [
  { label: 'Male', value: 'male' as const },
  { label: 'Female', value: 'female' as const },
  { label: 'Other', value: 'other' as const },
];

export function StudentDetailsForm({ standards, initial, submitLabel, loading, onSubmit }: Props) {
  const [standardId, setStandardId] = useState<string | null>(initial?.standardId ?? null);
  const [fullName, setFullName] = useState(initial?.fullName ?? '');
  const [dob, setDob] = useState(initial?.dob ?? '');
  const [gender, setGender] = useState<'male' | 'female' | 'other' | null>(initial?.gender ?? null);
  const [schoolName, setSchoolName] = useState(initial?.schoolName ?? '');
  const [section, setSection] = useState(initial?.section ?? '');
  const [rollNumber, setRollNumber] = useState(initial?.rollNumber ?? '');
  const [errors, setErrors] = useState<Errors>({});

  function submit() {
    const next: Errors = {};
    if (!standardId) next.standardId = 'Please choose a standard.';
    if (!fullName.trim()) next.fullName = 'Full name is required.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    onSubmit({
      standardId: standardId as string,
      fullName: fullName.trim(),
      dob: dob.trim() || null,
      gender,
      schoolName: schoolName.trim() || null,
      section: section.trim() || null,
      rollNumber: rollNumber.trim() || null,
    });
  }

  return (
    <View style={styles.form}>
      <View style={styles.field}>
        <ThemedText type="small" style={styles.label}>Standard</ThemedText>
        <ChipSelect
          options={standards.map((s) => ({ label: s.name, value: s.id }))}
          value={standardId}
          onChange={(v) => {
            setStandardId(v);
            setErrors((e) => ({ ...e, standardId: undefined }));
          }}
        />
        {errors.standardId ? <ThemedText type="small" style={styles.error}>{errors.standardId}</ThemedText> : null}
      </View>

      <Input
        label="Full name"
        placeholder="Jane Doe"
        autoCapitalize="words"
        value={fullName}
        onChangeText={(v) => {
          setFullName(v);
          setErrors((e) => ({ ...e, fullName: undefined }));
        }}
        error={errors.fullName}
      />
      <Input label="Date of birth" placeholder="YYYY-MM-DD" value={dob} onChangeText={setDob} />

      <View style={styles.field}>
        <ThemedText type="small" style={styles.label}>Gender</ThemedText>
        <ChipSelect options={GENDERS} value={gender} onChange={setGender} />
      </View>

      <Input label="School name" placeholder="Optional" value={schoolName} onChangeText={setSchoolName} />
      <Input label="Section" placeholder="Optional" value={section} onChangeText={setSection} />
      <Input label="Roll number" placeholder="Optional" value={rollNumber} onChangeText={setRollNumber} />

      <Button title={submitLabel} size="lg" loading={loading} onPress={submit} style={styles.submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.md },
  field: { gap: Spacing.xs },
  label: { opacity: 0.8, marginLeft: Spacing.xs },
  error: { color: '#dc2626', marginLeft: Spacing.xs },
  submit: { marginTop: Spacing.sm },
});
```

- [ ] **Step 3: ParentDetailsForm**

Create `expo-app/components/onboarding/parent-details-form.tsx`:
```tsx
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { ChipSelect } from '@/components/ui/chip-select';
import { Input } from '@/components/ui/input';
import { Spacing } from '@/constants/theme';
import type { ParentDetailsInput } from '@/lib/types';

interface Props {
  initial?: Partial<ParentDetailsInput>;
  submitLabel: string;
  loading?: boolean;
  onSubmit: (values: ParentDetailsInput) => void;
}

type Errors = { name?: string; relationship?: string; email?: string; mobile?: string };

const RELATIONSHIPS = [
  { label: 'Father', value: 'father' as const },
  { label: 'Mother', value: 'mother' as const },
  { label: 'Guardian', value: 'guardian' as const },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ParentDetailsForm({ initial, submitLabel, loading, onSubmit }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [relationship, setRelationship] = useState<'father' | 'mother' | 'guardian' | null>(
    initial?.relationship ?? null,
  );
  const [email, setEmail] = useState(initial?.email ?? '');
  const [mobile, setMobile] = useState(initial?.mobile ?? '');
  const [altContact, setAltContact] = useState(initial?.altContact ?? '');
  const [errors, setErrors] = useState<Errors>({});

  function submit() {
    const next: Errors = {};
    if (!name.trim()) next.name = 'Parent name is required.';
    if (!relationship) next.relationship = 'Select a relationship.';
    if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email.';
    if (mobile.trim().length < 7) next.mobile = 'Enter a valid mobile number.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    onSubmit({
      name: name.trim(),
      relationship: relationship as 'father' | 'mother' | 'guardian',
      email: email.trim(),
      mobile: mobile.trim(),
      altContact: altContact.trim() || null,
    });
  }

  return (
    <View style={styles.form}>
      <Input
        label="Parent / guardian name"
        placeholder="Full name"
        autoCapitalize="words"
        value={name}
        onChangeText={(v) => {
          setName(v);
          setErrors((e) => ({ ...e, name: undefined }));
        }}
        error={errors.name}
      />

      <View style={styles.field}>
        <ThemedText type="small" style={styles.label}>Relationship</ThemedText>
        <ChipSelect
          options={RELATIONSHIPS}
          value={relationship}
          onChange={(v) => {
            setRelationship(v);
            setErrors((e) => ({ ...e, relationship: undefined }));
          }}
        />
        {errors.relationship ? <ThemedText type="small" style={styles.error}>{errors.relationship}</ThemedText> : null}
      </View>

      <Input
        label="Parent email"
        placeholder="parent@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={(v) => {
          setEmail(v);
          setErrors((e) => ({ ...e, email: undefined }));
        }}
        error={errors.email}
      />
      <Input
        label="Parent mobile number"
        placeholder="10-digit number"
        keyboardType="phone-pad"
        value={mobile}
        onChangeText={(v) => {
          setMobile(v);
          setErrors((e) => ({ ...e, mobile: undefined }));
        }}
        error={errors.mobile}
      />
      <Input
        label="Alternate contact"
        placeholder="Optional"
        keyboardType="phone-pad"
        value={altContact}
        onChangeText={setAltContact}
      />

      <Button title={submitLabel} size="lg" loading={loading} onPress={submit} style={styles.submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.md },
  field: { gap: Spacing.xs },
  label: { opacity: 0.8, marginLeft: Spacing.xs },
  error: { color: '#dc2626', marginLeft: Spacing.xs },
  submit: { marginTop: Spacing.sm },
});
```

- [ ] **Step 4: Typecheck**

Run (in `expo-app/`): `npx tsc --noEmit`
Expected: PASS.

---

## Task F4: Onboarding group — layout + student & parent screens

**Files:**
- Create: `expo-app/app/(onboarding)/_layout.tsx`
- Create: `expo-app/app/(onboarding)/student-details.tsx`
- Create: `expo-app/app/(onboarding)/parent-details.tsx`

**Interfaces:**
- Consumes: `StudentDetailsForm`, `ParentDetailsForm`, `api.listStandards/saveOnboarding/sendParentOtp`, draft helpers.
- Produces: routes `/(onboarding)/student-details`, `/(onboarding)/parent-details`.

- [ ] **Step 1: Group layout**

Create `expo-app/app/(onboarding)/_layout.tsx`:
```tsx
import { Stack } from 'expo-router';

import { Colors, Fonts } from '@/constants/theme';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerTintColor: Colors.light.tint,
        headerTitleStyle: { fontFamily: Fonts.semibold },
        headerStyle: { backgroundColor: Colors.light.background },
        contentStyle: { backgroundColor: Colors.light.background },
      }}>
      <Stack.Screen name="student-details" options={{ title: 'Student details' }} />
      <Stack.Screen name="parent-details" options={{ title: 'Parent details' }} />
      <Stack.Screen name="verify-otp" options={{ title: 'Verify account' }} />
    </Stack>
  );
}
```

- [ ] **Step 2: Student details screen**

Create `expo-app/app/(onboarding)/student-details.tsx`:
```tsx
import { router } from 'expo-router';
import { useCallback } from 'react';

import { ThemedText } from '@/components/themed-text';
import { StudentDetailsForm } from '@/components/onboarding/student-details-form';
import { ErrorView } from '@/components/ui/error-view';
import { Loading } from '@/components/ui/loading';
import { Screen } from '@/components/ui/screen';
import { useApi } from '@/hooks/use-api';
import { api } from '@/lib/api';
import { loadDraft, saveDraft } from '@/lib/onboarding-draft';
import type { Standard, StudentDetailsInput } from '@/lib/types';

export default function StudentDetailsScreen() {
  const fetcher = useCallback(async (signal: AbortSignal) => {
    const data = await api.listStandards({ signal });
    return data.items;
  }, []);
  const { data, loading, error, refetch } = useApi<Standard[]>(fetcher);

  function handleSubmit(values: StudentDetailsInput) {
    const draft = loadDraft();
    saveDraft({ ...draft, student: values });
    router.push('/(onboarding)/parent-details');
  }

  if (loading) return <Loading label="Loading standards…" />;
  if (error) return <ErrorView message={error} onRetry={() => refetch()} />;

  const draft = loadDraft();

  return (
    <Screen edgeTop>
      <ThemedText type="display">Tell us about the student</ThemedText>
      <ThemedText style={{ opacity: 0.7, marginBottom: 16 }}>
        Pick a standard — you&apos;ll only see content for the standard you choose.
      </ThemedText>
      <StudentDetailsForm
        standards={data ?? []}
        initial={draft.student}
        submitLabel="Continue"
        onSubmit={handleSubmit}
      />
    </Screen>
  );
}
```

- [ ] **Step 3: Parent details screen**

Create `expo-app/app/(onboarding)/parent-details.tsx`:
```tsx
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ParentDetailsForm } from '@/components/onboarding/parent-details-form';
import { Screen } from '@/components/ui/screen';
import { api, ApiError } from '@/lib/api';
import { loadDraft, saveDraft } from '@/lib/onboarding-draft';
import type { ParentDetailsInput, StudentDetailsInput } from '@/lib/types';

export default function ParentDetailsScreen() {
  const [submitting, setSubmitting] = useState(false);
  const draft = loadDraft();

  async function handleSubmit(values: ParentDetailsInput) {
    const current = loadDraft();
    saveDraft({ ...current, parent: values });

    const student = current.student as StudentDetailsInput;
    if (!student?.standardId || !student?.fullName) {
      router.replace('/(onboarding)/student-details');
      return;
    }

    setSubmitting(true);
    try {
      await api.saveOnboarding({ student, parent: values });
      await api.sendParentOtp();
      router.replace('/(onboarding)/verify-otp');
    } catch (err) {
      Alert.alert('Could not continue', err instanceof ApiError ? err.message : 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen edgeTop>
      <ThemedText type="display">Parent / guardian</ThemedText>
      <ThemedText style={{ opacity: 0.7, marginBottom: 16 }}>
        We&apos;ll send a verification code to the parent&apos;s email.
      </ThemedText>
      <ParentDetailsForm
        initial={draft.parent}
        submitLabel="Send verification code"
        loading={submitting}
        onSubmit={handleSubmit}
      />
    </Screen>
  );
}
```

- [ ] **Step 4: Typecheck**

Run (in `expo-app/`): `npx tsc --noEmit`
Expected: PASS.

---

## Task F5: verify-otp screen

**Files:**
- Create: `expo-app/app/(onboarding)/verify-otp.tsx`

**Interfaces:**
- Consumes: `api.sendParentOtp/verifyParentOtp`, `clearDraft`.
- Produces: route `/(onboarding)/verify-otp`; on success clears draft and replaces to `/(tabs)`.

- [ ] **Step 1: Screen**

Create `expo-app/app/(onboarding)/verify-otp.tsx`:
```tsx
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { api, ApiError } from '@/lib/api';
import { clearDraft } from '@/lib/onboarding-draft';

export default function VerifyOtpScreen() {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  // Send (or re-send) is triggered by the parent-details screen before landing
  // here; on first mount we just show where it went by asking for a fresh send
  // only when the user taps Resend. Populate the masked target on mount.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.sendParentOtp();
        if (!active) return;
        setSentTo(res.sentTo);
        if (res.devCode) setCode(res.devCode); // dev convenience
      } catch (err) {
        if (!active) return;
        // A cooldown here is expected (parent-details already sent one).
        if (err instanceof ApiError && err.status !== 429) setError(err.message);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function handleVerify() {
    if (!/^\d{6}$/.test(code)) {
      setError('Enter the 6-digit code.');
      return;
    }
    setError(null);
    setVerifying(true);
    try {
      await api.verifyParentOtp(code);
      clearDraft();
      router.replace('/(tabs)');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not verify. Try again.');
    } finally {
      setVerifying(false);
    }
  }

  async function handleResend() {
    setError(null);
    setResending(true);
    try {
      const res = await api.sendParentOtp();
      setSentTo(res.sentTo);
      if (res.devCode) setCode(res.devCode);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not resend the code.');
    } finally {
      setResending(false);
    }
  }

  return (
    <Screen edgeTop>
      <ThemedText type="display">Verify account</ThemedText>
      <ThemedText style={styles.subtitle}>
        Enter the 6-digit code we emailed{sentTo ? ` to ${sentTo}` : ' to the parent'}.
      </ThemedText>

      <View style={styles.form}>
        <Input
          label="Verification code"
          placeholder="123456"
          keyboardType="number-pad"
          maxLength={6}
          value={code}
          onChangeText={(v) => {
            setCode(v.replace(/\D/g, ''));
            if (error) setError(null);
          }}
          error={error}
        />
        <Button title="Verify" size="lg" loading={verifying} onPress={handleVerify} />
        <Button title="Resend code" variant="ghost" loading={resending} onPress={handleResend} />
      </View>

      <ThemedText type="small" style={styles.note}>
        Verification is by email for now — we&apos;re switching to your mobile number soon.
      </ThemedText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  subtitle: { opacity: 0.7, marginBottom: Spacing.lg },
  form: { gap: Spacing.md },
  note: { opacity: 0.6, marginTop: Spacing.xl, textAlign: 'center' },
});
```

Note: the initial `useEffect` send is deliberately tolerant of a 429 cooldown, because `parent-details` already sent the first code just before navigating here.

- [ ] **Step 2: Typecheck**

Run (in `expo-app/`): `npx tsc --noEmit`
Expected: PASS.

---

## Task F6: Onboarding gate + route registration + index cleanup

**Files:**
- Create: `expo-app/hooks/use-onboarding-gate.ts`
- Modify: `expo-app/app/(tabs)/_layout.tsx`
- Modify: `expo-app/app/_layout.tsx` (register `(onboarding)` screen)
- Modify: `expo-app/app/(tabs)/index.tsx` (remove the ad-hoc choose-standard redirect)

**Interfaces:**
- Consumes: `api.getMe`, `loadDraft`, `resolveStartStep`, `STEP_ROUTES`.
- Produces: `useOnboardingGate()` → `{ ready: boolean; complete: boolean }`.

- [ ] **Step 1: Gate hook**

Create `expo-app/hooks/use-onboarding-gate.ts`:
```ts
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import { api } from '@/lib/api';
import { loadDraft, resolveStartStep, STEP_ROUTES } from '@/lib/onboarding-draft';

/**
 * Runs once when the tabs mount: fetches the profile, and if onboarding is not
 * complete, redirects into the (onboarding) group at the resolved step. Returns
 * `{ ready, complete }` so the caller can hold a loading state until resolved.
 */
export function useOnboardingGate(): { ready: boolean; complete: boolean } {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const me = await api.getMe({ signal: controller.signal });
        if (me.onboarding.complete) {
          setComplete(true);
          setReady(true);
          return;
        }
        const step = resolveStartStep(me, loadDraft());
        router.replace(STEP_ROUTES[step] as never);
        setReady(true);
      } catch {
        // 401 is handled inside api (clears session → root gate → login).
        // Any other error: mark ready so we don't hang on a blank screen.
        setReady(true);
      }
    })();
    return () => controller.abort();
  }, [router]);

  return { ready, complete };
}
```

- [ ] **Step 2: Gate the tabs**

Replace `expo-app/app/(tabs)/_layout.tsx` with:
```tsx
import { Tabs } from 'expo-router';

import { AppTabBar } from '@/components/ui/app-tab-bar';
import { Loading } from '@/components/ui/loading';
import { useOnboardingGate } from '@/hooks/use-onboarding-gate';

export default function TabLayout() {
  const { ready, complete } = useOnboardingGate();

  // Until onboarding resolves (or while redirecting into the wizard), hold a
  // loading state so content never flashes before verification.
  if (!ready || !complete) return <Loading label="Loading…" />;

  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <AppTabBar {...props} />}>
      <Tabs.Screen name="index" options={{ title: 'Learn' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
```

- [ ] **Step 3: Register the onboarding group**

In `expo-app/app/_layout.tsx`, add inside the `<Stack>` (next to the other `Stack.Screen` entries):
```tsx
        <Stack.Screen name="(onboarding)" options={{ headerShown: false }} />
```

- [ ] **Step 4: Remove the ad-hoc redirect in index**

In `expo-app/app/(tabs)/index.tsx`, the gate now guarantees a verified, standard-set profile before tabs render. Replace the fetcher's redirect block:
```ts
const fetcher = useCallback(async (signal: AbortSignal): Promise<LearnData> => {
  const me = await api.getMe({ signal });
  if (!me.standardId) {
    router.replace('/choose-standard');
    return { name: me.name, image: me.image, standardName: null, subjects: [] };
  }
  const data = await api.listSubjects(me.standardId, { signal });
  return { name: me.name, image: me.image, standardName: me.standardName, subjects: data.items };
}, []);
```
with:
```ts
const fetcher = useCallback(async (signal: AbortSignal): Promise<LearnData> => {
  const me = await api.getMe({ signal });
  // The onboarding gate guarantees a verified profile with a standard set
  // before the tabs mount, so standardId is present here.
  const data = await api.listSubjects(me.standardId as string, { signal });
  return { name: me.name, image: me.image, standardName: me.standardName, subjects: data.items };
}, []);
```
(If `router` becomes unused in this file after the edit, remove its import/usage to satisfy the linter.)

- [ ] **Step 5: Typecheck**

Run (in `expo-app/`): `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 6: Runtime walk-through**

Run the app (`npm run dev` at repo root, or start the Expo app). With a fresh signed-up account:
1. After login you land on **Student details** (not the tabs).
2. Fill standard + name → **Parent details** → submit sends a code (dev: printed in the backend console).
3. Enter the code → **Verify** → you land on the Learn tab with content.
4. Kill and reopen the app mid-wizard → it resumes at the right step (draft persisted).
Expected: all four behaviors hold.

---

## Task F7: Profile editing

**Files:**
- Create: `expo-app/app/edit-student.tsx`
- Create: `expo-app/app/edit-parent.tsx`
- Modify: `expo-app/app/(tabs)/profile.tsx` (add an "Edit details" section)
- Modify: `expo-app/app/_layout.tsx` (register the two edit routes)

**Interfaces:**
- Consumes: `StudentDetailsForm`, `ParentDetailsForm`, `api.getMe/listStandards/updateStudentDetails/updateParentDetails`.
- Produces: routes `/edit-student`, `/edit-parent`.

- [ ] **Step 1: Edit student screen**

Create `expo-app/app/edit-student.tsx`:
```tsx
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import { StudentDetailsForm } from '@/components/onboarding/student-details-form';
import { ErrorView } from '@/components/ui/error-view';
import { Loading } from '@/components/ui/loading';
import { Screen } from '@/components/ui/screen';
import { useApi } from '@/hooks/use-api';
import { api, ApiError } from '@/lib/api';
import type { Standard, StudentDetailsInput, StudentProfile } from '@/lib/types';

export default function EditStudentScreen() {
  const fetcher = useCallback(async (signal: AbortSignal) => {
    const [me, standards] = await Promise.all([api.getMe({ signal }), api.listStandards({ signal })]);
    return { me, standards: standards.items };
  }, []);
  const { data, loading, error, refetch } = useApi<{ me: StudentProfile; standards: Standard[] }>(fetcher);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(values: StudentDetailsInput) {
    setSaving(true);
    try {
      await api.updateStudentDetails(values);
      router.back();
    } catch (err) {
      Alert.alert('Could not save', err instanceof ApiError ? err.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading label="Loading…" />;
  if (error || !data) return <ErrorView message={error ?? 'Unavailable.'} onRetry={() => refetch()} />;

  const { me } = data;
  return (
    <Screen edgeTop>
      <StudentDetailsForm
        standards={data.standards}
        initial={{
          standardId: me.standardId ?? undefined,
          fullName: me.fullName ?? me.name,
          dob: me.dob,
          gender: me.gender,
          schoolName: me.schoolName,
          section: me.section,
          rollNumber: me.rollNumber,
        }}
        submitLabel="Save changes"
        loading={saving}
        onSubmit={handleSubmit}
      />
    </Screen>
  );
}
```

- [ ] **Step 2: Edit parent screen**

Create `expo-app/app/edit-parent.tsx`:
```tsx
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import { ParentDetailsForm } from '@/components/onboarding/parent-details-form';
import { ErrorView } from '@/components/ui/error-view';
import { Loading } from '@/components/ui/loading';
import { Screen } from '@/components/ui/screen';
import { useApi } from '@/hooks/use-api';
import { api, ApiError } from '@/lib/api';
import type { ParentDetailsInput, StudentProfile } from '@/lib/types';

export default function EditParentScreen() {
  const fetcher = useCallback((signal: AbortSignal) => api.getMe({ signal }), []);
  const { data: me, loading, error, refetch } = useApi<StudentProfile>(fetcher);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(values: ParentDetailsInput) {
    setSaving(true);
    try {
      await api.updateParentDetails(values);
      router.back();
    } catch (err) {
      Alert.alert('Could not save', err instanceof ApiError ? err.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading label="Loading…" />;
  if (error || !me) return <ErrorView message={error ?? 'Unavailable.'} onRetry={() => refetch()} />;

  return (
    <Screen edgeTop>
      <ParentDetailsForm
        initial={me.parent ?? undefined}
        submitLabel="Save changes"
        loading={saving}
        onSubmit={handleSubmit}
      />
    </Screen>
  );
}
```

- [ ] **Step 3: Add edit buttons to Profile**

In `expo-app/app/(tabs)/profile.tsx`, add an edit section. After the closing `</Card>` (the details card) and before the `Sign out` `<Button>`, insert:
```tsx
      <View style={styles.editButtons}>
        <Button
          title="Edit student details"
          variant="secondary"
          icon="user"
          onPress={() => router.push('/edit-student')}
        />
        <Button
          title="Edit parent details"
          variant="secondary"
          icon="users"
          onPress={() => router.push('/edit-parent')}
        />
      </View>
```
And add to the `StyleSheet.create({...})` object:
```tsx
  editButtons: {
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
```
(`Button`, `router`, and `Spacing` are already imported in this file. If the icon names `user`/`users` are not valid in the `Icon` set, drop the `icon` prop.)

- [ ] **Step 4: Register the edit routes**

In `expo-app/app/_layout.tsx`, add inside the `<Stack>`:
```tsx
        <Stack.Screen name="edit-student" options={{ title: 'Edit student details' }} />
        <Stack.Screen name="edit-parent" options={{ title: 'Edit parent details' }} />
```

- [ ] **Step 5: Typecheck**

Run (in `expo-app/`): `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 6: Runtime check**

Open Profile → tap **Edit student details** → change the section → save → reopen: the change persists (via `getMe`). Repeat for **Edit parent details**.
Expected: edits round-trip through the backend.

---

## Manual follow-ups (not code tasks)

- Create a **Resend** account, verify a sender domain, set `RESEND_API_KEY` and `RESEND_FROM_EMAIL` in the backend production env. Until then, dev logs the OTP to the server console. (Track alongside the existing audit follow-ups.)
- **SMS switch ("soon"):** implement an `SmsOtpChannel` behind the same `Mailer`-style interface and swap it into `getMailer()`/a new `getOtpChannel()`; the OTP screen copy already promises this.

---

## Self-Review

**Spec coverage:**
- Auth model (email/pw + OTP gate) → Tasks B6/B7 (gate is `requireVerified`, login untouched). ✓
- Email OTP via Resend + dev fallback + "mobile soon" note → B4 (mailer), F5 (note). ✓
- All fields except photo → B2 (columns), F3 (forms). ✓
- Local-storage draft resume → F2 (SecureStore draft), F4/F5 (write/clear), F6 (resume). Deviation from spec (SecureStore instead of AsyncStorage) documented in Global Constraints. ✓
- Editable from Profile → F7. ✓
- Derived onboarding state (`nextStep`) → B6 (`getMe`), F6 (gate). ✓
- Content gating server + client → B7 (`requireVerified`), F6 (gate). ✓
- Existing/legacy users resume at parent step → falls out of `getMe` `nextStep` derivation (profile exists, no parent → `parent`). ✓

**Placeholder scan:** No TBD/TODO; every code step shows complete code. The parent-email re-verification nuance is an explicit documented deferral, not a placeholder. ✓

**Type consistency:** `OnboardingStep`, `StudentDetailsInput`, `ParentDetailsInput`, `OnboardingInput`, `ParentDetails`, `Onboarding` are defined once in `lib/types.ts` (F1) and consumed unchanged by forms (F3), screens (F4/F5/F7), draft (F2), and gate (F6). Backend `getMe` (B6) returns keys matching the frontend `StudentProfile` (F1). Repository/service/controller names (`upsertProfileDetails`, `saveOnboarding`, `sendOtp`, `verifyOtp`, `updateStudentDetails`, `updateParentDetails`, `isVerified`) are consistent across B5/B6/B7. ✓

**TDD note:** Only the pure OTP helper is unit-tested (B3) because the repo has no test harness; every other task ends in a typecheck + runtime checkpoint. This is an intentional, documented adaptation.
