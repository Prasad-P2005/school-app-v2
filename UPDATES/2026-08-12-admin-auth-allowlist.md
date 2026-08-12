# 2026-08-12 — Admin auth allowlist + admin-app denial UX

## Summary

Fixed admin sign-in 403s caused by an empty database `admins` allowlist. Seed now upserts admin emails into that table. Admin app shows **“No access to this email yet.”** when a non-admin email/password or OAuth session hits `/api/admin/me`.

Also introduced this `UPDATES/` folder: agents must document each commit on `main` here.

## Areas touched

- `admin-app/` (new app tree; login denied messaging)
- `backend/scripts/seed-admin.ts` — upserts `admins` rows for `ADMIN_EMAIL` + `ADMIN_EMAILS`
- `backend/src/middlewares/auth.middleware.ts` — role from DB `admins` table
- `backend/src/db/schema/admins.ts` + migrations reset/squash to include `admins`
- `backend/src/config/env.ts`, `backend/.env.example`, `backend/src/app.ts` — docs/comments
- `UPDATES/` — agent change log

## Env / ops

- Runtime ADMIN role = active row in `admins` (not `ADMIN_EMAILS` alone).
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` — seed user
- `ADMIN_EMAILS` — optional comma-separated extras for seed upsert only
- After deploy: run migrations, then `npm run seed:admin` in `backend/`
- Do not commit `.env`

## Follow-ups

- Ensure production DB has allowlisted operator emails in `admins`
- Confirm `BETTER_AUTH_URL` matches the real API origin in each environment
