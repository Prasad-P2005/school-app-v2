# 2026-08-12 — OAuth password linking + account password management

## Summary

Added account-password management so Better Auth users can have both Google OAuth and email/password login methods on the same user.

- **Students who sign up with Google can optionally provide a password** on the signup form. If they do, the password is linked to their existing Better Auth user after OAuth completes.
- **Students can set a first password or change an existing password** from the profile screen.
- **Admins can change an existing password** from the profile screen. Admins do not get a set-password prompt because admin accounts are seeded with credentials, not self-serve signed up.
- The backend exposes a small account-password API shared by both apps.

Better Auth's `setPassword` endpoint is server-only, so the backend wraps it in an Express route. `changePassword` is also wrapped to keep both apps on the same custom response envelope and session handling.

## Areas touched

- `backend/src/validators/account-password.validator.ts` — new password schemas
- `backend/src/controllers/account.controller.ts` — password status, set, change
- `backend/src/routes/account.routes.ts` — `GET/POST/PATCH /api/account/password`
- `backend/src/routes/index.ts` — mount account routes
- `expo-app/lib/pending-password.ts` — in-memory Google-signup password holder
- `expo-app/lib/api.ts` — password API helpers
- `expo-app/app/password.tsx` — set/change password screen
- `expo-app/app/_layout.tsx` — register screen + route pending Google password to it
- `expo-app/app/(auth)/signup.tsx` — optional Google password capture
- `expo-app/app/(auth)/login.tsx` — clear stale pending password on non-Google login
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
