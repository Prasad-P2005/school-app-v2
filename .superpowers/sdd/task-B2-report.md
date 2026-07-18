# Task B2 Report — Schema: parent_details + student_profiles columns + migration

**Date:** 2026-07-18
**Status:** DONE

---

## Files Changed

| Action  | File                                                          |
|---------|---------------------------------------------------------------|
| Modified | `backend/src/db/schema/student-profiles.ts`                  |
| Created  | `backend/src/db/schema/parent-details.ts`                    |
| Modified | `backend/src/db/schema/index.ts`                             |
| Generated | `backend/src/db/migrations/0003_dear_gorgon.sql`            |

---

## Changes Made

### `student-profiles.ts`
- Added `date` to the drizzle import (`import { date, pgTable, text, uuid }`)
- Added 6 nullable columns: `fullName`, `dob`, `gender`, `schoolName`, `section`, `rollNumber`

### `parent-details.ts` (new)
- New `parentDetails` table with `user_id` PK (FK → `user.id` cascade), `name`, `relationship`, `email`, `mobile`, `altContact`, `otpCodeHash`, `otpSalt`, `otpExpiresAt`, `otpAttempts` (default 0), `otpLastSentAt`, `verifiedAt`, plus `...timestamps`

### `index.ts`
- Added `export * from './parent-details.js';` (inserted above `standards.js` export)

---

## Generated Migration: `0003_dear_gorgon.sql`

```sql
CREATE TABLE "parent_details" (
    "user_id" text PRIMARY KEY NOT NULL,
    "name" text NOT NULL,
    "relationship" text NOT NULL,
    "email" text NOT NULL,
    "mobile" text NOT NULL,
    "alt_contact" text,
    "otp_code_hash" text,
    "otp_salt" text,
    "otp_expires_at" timestamp with time zone,
    "otp_attempts" integer DEFAULT 0 NOT NULL,
    "otp_last_sent_at" timestamp with time zone,
    "verified_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT now() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "full_name" text;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "dob" date;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "gender" text;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "school_name" text;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "section" text;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "roll_number" text;--> statement-breakpoint
ALTER TABLE "parent_details" ADD CONSTRAINT "parent_details_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE cascade;
```

All columns on `student_profiles` are nullable (no NOT NULL constraint); `parent_details` columns use correct nullability per spec.

---

## Command Outputs

### `npm run db:generate`
```
15 tables
parent_details 14 columns 0 indexes 1 fks
student_profiles 10 columns 0 indexes 2 fks
[✓] Your SQL migration file ➜ src\db\migrations\0003_dear_gorgon.sql 🚀
```
Non-interactive; no rename prompts.

### `npm run db:migrate`
```
[✓] migrations applied successfully!
```
Applied cleanly against local dev DB on port 5433.

### `npm run typecheck`
```
(no output — zero type errors)
```

---

## Concerns
None. The migration is purely additive (new table + new nullable columns only). No destructive changes.
