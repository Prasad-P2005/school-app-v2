# Task B1 Report — Dependencies, env vars, and vitest

**Date:** 2026-07-18
**Status:** DONE

## What was done

### Step 1: npm installs (in backend/)
- `npm install resend` — added `resend` (5 packages) to dependencies
- `npm install -D vitest` — added `vitest` (43 packages) to devDependencies

### Step 2: Scripts added to backend/package.json
Added to `"scripts"`:
```json
"test": "vitest run",
"test:watch": "vitest"
```

### Step 3: Created backend/vitest.config.ts
```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
```

### Step 4: Added env vars to baseEnvSchema in backend/src/config/env.ts
Appended inside the existing `baseEnvSchema` object (after `LOG_LEVEL`):
```ts
RESEND_API_KEY: z.string().optional(),
RESEND_FROM_EMAIL: z.string().email().optional(),
OTP_EXPIRY_MINUTES: z.coerce.number().int().positive().default(10),
OTP_MAX_ATTEMPTS: z.coerce.number().int().positive().default(5),
OTP_RESEND_COOLDOWN_SECONDS: z.coerce.number().int().positive().default(60),
```

### Step 5: Added TooManyRequestsError to backend/src/errors/app-error.ts
Added after `ConflictError`:
```ts
export class TooManyRequestsError extends AppError {
  constructor(message = 'Too many requests', errors: unknown[] = []) {
    super(message, 429, errors);
  }
}
```

## Files changed
- `backend/package.json` — added resend + vitest deps; added test/test:watch scripts
- `backend/src/config/env.ts` — added 5 OTP/Resend env vars to baseEnvSchema
- `backend/src/errors/app-error.ts` — added TooManyRequestsError (HTTP 429)
- `backend/vitest.config.ts` — created new file

## Typecheck result
Command: `npm run typecheck` (in backend/)
Output: PASS — zero errors, zero warnings (clean exit, no output beyond the script invocation line)

## Concerns
None. All steps executed as specified. No peer-dep errors from either install.
