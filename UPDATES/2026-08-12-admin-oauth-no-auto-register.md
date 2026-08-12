# 2026-08-12 — Admin OAuth link fix + no auto-register

## Summary

Fixed admin Google OAuth for seeded credential admins, and stopped non-admin OAuth (and admin self-serve signup) from creating Better Auth users.

**Root causes**
1. Seed created admins with `emailVerified=false` and no Google `account` row. Better Auth blocked implicit Google linking (`account not linked`) while email/password still worked.
2. Google OAuth had open registration: unknown emails created `user`/`account`/`session` rows before the admin-app gate denied access and signed out — orphan rows stayed in the DB.
3. Admin deep-link scheme mismatched (`edzyadmin` vs `edzy-admin`), which could break native OAuth return.

**Desired flow now**
1. Admin users come only from backend seed/migration (`seed:admin` + `admins` allowlist).
2. Allowlisted admins can sign in with email/password **or** Google (first Google login links to the existing user).
3. Non-admin Google OAuth does **not** insert users.

## Areas touched

- `backend/src/auth/auth.ts` — `disableImplicitSignUp` on Google; `account.accountLinking.trustedProviders: ['google']`
- `backend/scripts/seed-admin.ts` — mark allowlisted users `emailVerified=true`
- `admin-app/app.json` — scheme `edzy-admin` (aligned with client + backend trusted origin)
- `admin-app/app/(auth)/login.tsx` — map OAuth “signup disabled” → “No access…”
- `admin-app/app/(auth)/signup.tsx` — no self-registration UI
- `admin-app/app/(auth)/_layout.tsx` — hide signup from nav
- `expo-app/app/(auth)/signup.tsx` — `requestSignUp: true` for intentional student Google signup
- `expo-app/app/(auth)/login.tsx` — clearer error when Google account has no user yet

## Env / ops

- No new env vars.
- After deploy: restart backend; run `npm run seed:admin` in `backend/` so existing admin rows get `email_verified=true`.
- Optional cleanup of prior OAuth junk (non-allowlisted users created during testing):
  ```sql
  -- review first; cascades sessions/accounts
  DELETE FROM "user"
  WHERE lower(email) NOT IN (SELECT lower(email) FROM admins)
    AND id IN (
      SELECT user_id FROM account WHERE provider_id = 'google'
    );
  ```
- Google Cloud redirect must remain `{BETTER_AUTH_URL}/api/auth/callback/google`.
- Native admin OAuth uses scheme `edzy-admin://` (rebuild/reload admin-app after scheme change).
- Do not commit `.env`.
