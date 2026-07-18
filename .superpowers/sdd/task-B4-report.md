# Task B4 Report — Mailer module (Resend + dev console fallback)

**Date:** 2026-07-18

## Files Changed

| Action | File |
|--------|------|
| Created | `backend/src/utils/mask.ts` |
| Created | `backend/src/services/mailer.ts` |

## What was done

1. Created `backend/src/utils/mask.ts` with `maskEmail(email: string): string` — masks an email by keeping the first 2 characters of the local part and replacing the rest with asterisks (minimum 1 asterisk), verbatim from the spec.

2. Created `backend/src/services/mailer.ts` with:
   - `Mailer` interface exposing `sendOtp(to, code): Promise<void>`
   - `ResendMailer` class — uses the `resend` npm package; calls `client.emails.send(...)` and throws on `error` in the response
   - `ConsoleMailer` class — dev fallback that logs the OTP code to console (with `eslint-disable-next-line no-console` as specified)
   - `getMailer()` factory — returns `ResendMailer` if both `env.RESEND_API_KEY` and `env.RESEND_FROM_EMAIL` are set, else `ConsoleMailer`

## Typecheck

Command: `npm run typecheck` (in `backend/`)
Output:
```
> student-app-backend@1.0.0 typecheck
> node node_modules/typescript/bin/tsc --noEmit
```
Exit code: 0 (PASS — no errors, no warnings)

## Resend typings concern

None. The `resend` package's `emails.send()` returns `{ data, error }` as used in the spec. The destructured `{ error }` pattern and `error.message` property typed correctly — TypeScript accepted it without any coercion or assertion needed.

## Notes

- Neither file is wired into any route (per spec; that is Task B6's responsibility).
- `env.RESEND_API_KEY` and `env.RESEND_FROM_EMAIL` are already declared as `z.string().optional()` in `backend/src/config/env.ts`, which is why the truthiness guard in `getMailer()` correctly narrows them to `string` for the `ResendMailer` constructor.
- `env.OTP_EXPIRY_MINUTES` has a default of `10` in the schema, so it is always a `number` (never undefined).
