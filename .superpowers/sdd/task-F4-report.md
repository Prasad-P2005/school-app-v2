# Task F4 Report — Onboarding group: layout + student & parent screens

**Date:** 2026-07-18

## Files Created

1. `expo-app/app/(onboarding)/_layout.tsx` — Stack layout matching `(auth)/_layout.tsx` convention; registers student-details, parent-details, verify-otp screens.
2. `expo-app/app/(onboarding)/student-details.tsx` — fetches standards via `useApi(api.listStandards)`, renders `StudentDetailsForm` prefilled from draft, on submit saves draft and pushes to parent-details.
3. `expo-app/app/(onboarding)/parent-details.tsx` — renders `ParentDetailsForm` prefilled from draft; on submit saves draft, validates student data, calls `api.saveOnboarding` + `api.sendParentOtp`, then replaces to verify-otp.

## Files Modified

4. `expo-app/.expo/types/router.d.ts` — Added `/(onboarding)/student-details`, `/(onboarding)/parent-details`, and `/(onboarding)/verify-otp` to all three typed-route fields (`hrefInputParams`, `hrefOutputParams`, `href`). This is required because expo-router typed routes are generated from the file system; since the dev server was not running, the file was updated manually to match the new routes. This is a generated file — it will be overwritten by `expo start` / `npx expo export`, which is the intended workflow.

## TypeScript result

`npx tsc --noEmit` — **PASS** (zero errors, zero warnings).

## Component/prop name verification

- `Screen` — found at `components/ui/screen.tsx`; `edgeTop` prop exists (line 14). OK.
- `Loading` — found at `components/ui/loading.tsx`; `label` prop used in `choose-standard.tsx`. OK.
- `ErrorView` — found at `components/ui/error-view.tsx`; `message` + `onRetry` props used in `choose-standard.tsx`. OK.
- `StudentDetailsForm` — named export from `components/onboarding/student-details-form.tsx`; props: `standards`, `initial`, `submitLabel`, `loading`, `onSubmit`. All spec props present. OK.
- `ParentDetailsForm` — named export from `components/onboarding/parent-details-form.tsx`; props: `initial`, `submitLabel`, `loading`, `onSubmit`. All spec props present. OK.
- `useApi` — `@/hooks/use-api`; returns `{ data, loading, error, refreshing, refetch }`. OK.
- `api`, `ApiError` — `@/lib/api`. OK.
- `loadDraft`, `saveDraft` — `@/lib/onboarding-draft`. OK.
- `Standard`, `StudentDetailsInput`, `ParentDetailsInput` — `@/lib/types`. OK.

## Concerns

None. All referenced components matched their actual exports and prop signatures exactly. The `verify-otp` route string in parent-details is intentional (F5 creates the file); typed routes were pre-registered so tsc does not fail on it.
