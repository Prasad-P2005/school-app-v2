# 2026-08-12 — OAuth password linking + account password management

## Summary

Added account-password management so Better Auth users can have both Google OAuth and email/password login methods on the same user.

- **Students can sign up with Google directly from the login screen.** `signIn.social` now passes `requestSignUp: true` there, so first-time OAuth users no longer have to visit the signup page. The same password setup screen is used after OAuth; existing Google users who already have a password are redirected straight to tabs.
- **Students can set a first password or change an existing password** from the profile screen.
- **Admins can change an existing password** from the profile screen. Admins do not get a set-password prompt because admin accounts are seeded with credentials, not self-serve signed up.
- The backend exposes a small account-password API shared by both apps.

Better Auth's `setPassword` endpoint is server-only, so the backend wraps it in an Express route. `changePassword` is also wrapped to keep both apps on the same custom response envelope and session handling.

## Areas touched

- `backend/src/validators/account-password.validator.ts` — new password schemas
- `backend/src/controllers/account.controller.ts` — password status, set, change
- `backend/src/routes/account.routes.ts` — `GET/POST/PATCH /api/account/password`
- `backend/src/routes/index.ts` — mount account routes
- `expo-app/lib/pending-password.ts` — in-memory Google-signup password prefill
- `expo-app/lib/pending-oauth-signup.ts` — in-memory first-time OAuth setup flag
- `expo-app/lib/api.ts` — password API helpers
- `expo-app/app/password.tsx` — set/change password screen
- `expo-app/app/_layout.tsx` — register screen + route first-time OAuth signup to password setup
- `expo-app/app/(auth)/signup.tsx` — optional Google password prefill + setup flag
- `expo-app/app/(auth)/login.tsx` — Google login now allows first-time signup and routes through password setup when needed
- `expo-app/app/(tabs)/profile.tsx` — password action
- `admin-app/lib/api.ts` — password API helpers
- `admin-app/app/password.tsx` — change password screen
- `admin-app/app/_layout.tsx` — register screen
- `admin-app/app/(tabs)/profile.tsx` — change-password action

## Env / ops impact

- No new environment variables.
- No database migration required. Better Auth's existing `account` table stores credential accounts (`provider_id = 'credential'` with `password`).
- After deploy, no seed step is required for this change.

## Follow-ups

- Password policy is still Better Auth's default minimum of 8 characters. If a stronger student-facing policy is desired, add `emailAndPassword.minPasswordLength`/`maxPasswordLength` or stronger validation later.
- This change does not offer Google OAuth account linking from the profile screen; linking only happens through existing Better Auth OAuth flows.
