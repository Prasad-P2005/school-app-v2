# Task B6 Report — Validators + Onboarding Service

**Date:** 2026-07-18

## Files Changed

### Created
1. `backend/src/validators/onboarding.validator.ts`
   - Exports: `studentDetailsSchema`, `parentDetailsSchema`, `onboardingSchema`, `verifyOtpSchema`
   - All schemas use `.strict()` to reject unknown keys

2. `backend/src/services/onboarding.service.ts`
   - Exports: `onboardingService` object with `saveOnboarding`, `sendOtp`, `verifyOtp`, `updateStudentDetails`, `updateParentDetails`
   - Imports `studentService` from `./student.service.js` for the `getMe` calls (no circular import — `student.service.ts` does NOT import `onboarding.service.ts`)
   - `mailer` is instantiated at module load time via `getMailer()`

### Modified
3. `backend/src/services/student.service.ts`
   - Replaced the old `getMe` method (lines 139–143, simple pass-through of `findMe` result) with the extended version that assembles `parent` from the joined `parentDetails` columns and derives `onboarding.{ nextStep, complete }`.
   - Step order: `student → parent → otp → complete` (no `standardId` → student; no parent row → parent; parent not verified → otp; else complete).
   - All other methods (`listStandards`, `listSubjects`, `listChapters`, `getChapterDetail`, `getTopicDetail`, `getTestDetail`, `submitTest`, `getPracticeDetail`, `setMyStandard`) left untouched.

## What Was Replaced in student.service.ts

**Old `getMe`:**
```ts
async getMe(userId: string) {
  const me = await studentRepository.findMe(userId);
  if (!me) throw new NotFoundError('User not found');
  return me;
}
```

**New `getMe`:** assembles the `parent` object from `me.parentUserId/parentName/...` columns (null when no parent row), derives `nextStep`, and returns the full extended shape including `parent` and `onboarding`.

## Typecheck Output

```
> student-app-backend@1.0.0 typecheck
> node node_modules/typescript/bin/tsc --noEmit
```

Exit code 0 — **PASS**, no errors.

## Circular-Import Check

- `onboarding.service.ts` imports `studentService` from `./student.service.js` ✓
- `student.service.ts` imports only `studentRepository` from the repositories layer — it does NOT import `onboarding.service.ts` ✓
- No circular dependency exists between the two service files.

## Concerns / Notes

- `import type { onboardingSchema, ... }` in `onboarding.service.ts` uses `import type` (type-only) so the validators are not loaded at runtime by the service — only their inferred types are used. This is correct and intentional per the spec.
- The `updateParentDetails` path does NOT reset `verifiedAt` on email change, per the documented decision in the plan: "an established, verified user is never re-locked out of content for changing contact info."
- `mailer` is eagerly instantiated at module top level. This is consistent with the spec code and the `mailer.ts` pattern.
- `findMe` in `studentRepository` already joins `parentDetails` (left join) and selects all `parentUserId/parentName/...` columns, so the extended `getMe` works without any DB changes.
