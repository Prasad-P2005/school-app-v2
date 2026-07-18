# Task B5 Report — Repositories: parentRepository + findMe extension

**Date:** 2026-07-18  
**Status:** COMPLETE — typecheck PASSED

---

## Files Changed

### Created
- `backend/src/repositories/parent.repository.ts`

### Modified
- `backend/src/repositories/student.repository.ts`

---

## parent.repository.ts (new file)

Full implementation verbatim from spec. Exports `parentRepository` with:
- `find(userId)` — select by PK, returns row | undefined
- `upsert(userId, data)` — insert with `onConflictDoUpdate` on `parentDetails.userId`
- `update(userId, data)` — plain update with `sql\`now()\`` for `updatedAt`
- `setOtp(userId, otp)` — sets hash/salt/expiresAt/lastSentAt, resets `otpAttempts` to 0
- `incrementAttempts(userId)` — `sql\`${parentDetails.otpAttempts} + 1\``
- `markVerified(userId)` — sets `verifiedAt: sql\`now()\``, clears otp fields, resets attempts
- `isVerified(userId)` — returns `Boolean(row?.verifiedAt)`

---

## student.repository.ts changes

### (a) Schema import — added `parentDetails`
```ts
// Before:
import { chapters, options, practices, questions, standards, studentProfiles, subjects, tests, topicImages, topics, user } from '../db/schema/index.js';
// After:
import { chapters, options, parentDetails, practices, questions, standards, studentProfiles, subjects, tests, topicImages, topics, user } from '../db/schema/index.js';
```

### (b) drizzle-orm import — added `sql`
```ts
// Before:
import { and, asc, eq, inArray, isNull } from 'drizzle-orm';
// After:
import { and, asc, eq, inArray, isNull, sql } from 'drizzle-orm';
```

### (c) `findMe` — extended select + leftJoin on parentDetails
Added new select keys: `fullName`, `dob`, `gender`, `schoolName`, `section`, `rollNumber` (from `studentProfiles`) and `parentUserId`, `parentName`, `parentRelationship`, `parentEmail`, `parentMobile`, `parentAltContact`, `parentVerifiedAt` (from `parentDetails`).  
Added `.leftJoin(parentDetails, eq(parentDetails.userId, user.id))`.

### (d) `upsertProfileDetails` — added after `upsertMyStandard`
Insert with `onConflictDoUpdate` on `studentProfiles.userId`, sets all student detail fields plus `updatedAt: sql\`now()\``.  
No other methods were touched.

---

## Typecheck Output

```
> student-app-backend@1.0.0 typecheck
> node node_modules/typescript/bin/tsc --noEmit
```
Exit code: 0 (PASS, no errors or warnings)

---

## Concerns

None. The `parentDetails` schema uses `text` columns for `relationship` (not a pg enum), so the `ParentInput.relationship: string` type in the repository is fully compatible. The `dob` column is a Drizzle `date` type which returns `string` at runtime — this matches the `data.dob?: string | null` input type in `upsertProfileDetails` without any cast needed.

---

## Post-completion fix (2026-07-18)

**Issue:** `markVerified()` method was clearing `otpCodeHash`, `otpSalt`, `otpExpiresAt`, and resetting `otpAttempts` to 0, but did not clear `otpLastSentAt`.

**Fix:** Added `otpLastSentAt: null,` to the `.set()` object in `markVerified()`, placing it after `otpExpiresAt: null,` alongside other cleared OTP fields.

**Final set object keys:** `verifiedAt`, `otpCodeHash`, `otpSalt`, `otpExpiresAt`, `otpLastSentAt`, `otpAttempts`, `updatedAt`

**Typecheck result:** PASSED (exit code 0, no errors)
