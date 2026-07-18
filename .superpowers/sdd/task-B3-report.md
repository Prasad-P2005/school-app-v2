# Task B3 Report — OTP Crypto Helper (TDD)

**Date:** 2026-07-18  
**Task:** B3 — OTP crypto helper  
**Approach:** Strict TDD (RED → GREEN)

---

## Files Changed

| Action | Path |
|--------|------|
| Created | `backend/src/utils/otp.test.ts` |
| Created | `backend/src/utils/otp.ts` |

---

## TDD Evidence

### RED — Failing test (before implementation)

**Command (run in `backend/`):** `npm run test`

**Output:**
```
> student-app-backend@1.0.0 test
> vitest run

 RUN  v4.1.10 C:/Users/Vighnesh/Desktop/home/Solithix/core-labs/school-app/backend

 ❯ src/utils/otp.test.ts (0 test)

⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/utils/otp.test.ts [ src/utils/otp.test.ts ]
Error: Cannot find module './otp.js' imported from C:/Users/Vighnesh/Desktop/home/Solithix/core-labs/school-app/backend/src/utils/otp.test.ts
 ❯ src/utils/otp.test.ts:3:1
      1| import { describe, expect, it } from 'vitest';
      2|
      3| import { generateOtpCode, hashOtp, makeSalt, verifyOtp } from './otp.j…
       | ^

 Test Files  1 failed (1)
      Tests  no tests
   Start at  16:44:08
   Duration  230ms (transform 25ms, setup 0ms, import 0ms, tests 0ms, environment 0ms)
```

**Why expected:** `otp.ts` did not exist yet, so the ESM `.js` import alias for it resolved to nothing. This is the correct RED state — the test file loaded but the module under test was absent.

---

### GREEN — Passing test (after implementation)

**Command (run in `backend/`):** `npm run test`

**Output:**
```
> student-app-backend@1.0.0 test
> vitest run

 RUN  v4.1.10 C:/Users/Vighnesh/Desktop/home/Solithix/core-labs/school-app/backend

 Test Files  1 passed (1)
      Tests  4 passed (4)
   Start at  16:44:21
   Duration  502ms (transform 70ms, setup 0ms, import 85ms, tests 228ms, environment 0ms)
```

All 4 tests pass; output is pristine (no warnings or noise).

---

## Concerns

None. The implementation uses only Node's built-in `node:crypto` module — no new dependencies. The `scryptSync` call in `hashOtp` is slightly slow-by-design (key stretching), but the 50-iteration loop in the first test still completed in 228 ms total, well within acceptable test time.
