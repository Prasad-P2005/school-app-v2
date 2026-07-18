# Final-review fixes

Applied 2026-07-18.

## PF1 — Remove duplicate OTP send

**File:** `expo-app/app/(onboarding)/parent-details.tsx`

Removed the `await api.sendParentOtp();` call from `handleSubmit`. The `verify-otp`
screen's mount `useEffect` already sends the code on arrival; the extra call in
`parent-details` guaranteed a 429 on every navigation.

## M1 — Machine-readable 403 code

**File A:** `backend/src/errors/app-error.ts`

Extended `ForbiddenError` to accept an optional `errors` array (mirroring
`ConflictError`), forwarded to `AppError`:

```ts
export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden', errors: unknown[] = []) {
    super(message, 403, errors);
  }
}
```

**File B:** `backend/src/middlewares/require-verified.middleware.ts`

Updated the throw to include the machine-readable error code:

```ts
throw new ForbiddenError('Complete onboarding to access content', [{ code: 'ONBOARDING_INCOMPLETE' }]);
```

## M2 — Dev-guard devCode prefill

**File:** `expo-app/app/(onboarding)/verify-otp.tsx`

Changed both `if (res.devCode) setCode(res.devCode)` occurrences (mount `useEffect`
and `handleResend`) to `if (__DEV__ && res.devCode) setCode(res.devCode)` so the
OTP auto-fill never leaks into production builds. `__DEV__` is a React Native global
— no import needed.

## M4 — Stale comment on auth-gate useEffect

**File:** `expo-app/app/_layout.tsx`

Replaced the outdated comment that referenced `choose-standard` as an onboarding
route with a concise, accurate description: the root auth gate only switches between
`(auth)` and the app; onboarding routing is handled by the gate inside `(tabs)`.

---

## Verification

### Backend typecheck

```
cd backend && npm run typecheck
```

**Result:** PASS (no output, exit 0)

### Frontend tsc

```
cd expo-app && npx tsc --noEmit
```

**Result:** PASS (no output, exit 0)
