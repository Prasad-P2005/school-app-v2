# Onboarding Wizard — Design Spec

- **Date:** 2026-07-18
- **Status:** Approved (pending spec review)
- **Author:** brainstormed with Claude Code

## 1. Goal

Reshape post-signup onboarding into a guided wizard that collects student and
parent details, verifies the account via an OTP sent to the parent's email, and
only then unlocks the content for the student's chosen standard.

Target flow:

```
login / signup
  → student-details  (includes standard selection)
  → parent-details
  → verify-otp        (6-digit code emailed to the parent)
  → account verified
  → standard-gated content in (tabs)
```

## 2. Current state (as-built)

- **Stack:** Expo SDK 54 + expo-router; Better Auth (email/password + Google
  OAuth); Express + Drizzle + Postgres backend; native `StyleSheet` styling.
- **Auth gate:** `expo-app/app/_layout.tsx` redirects unauthenticated users to
  `/(auth)/login`.
- **Onboarding today:** a single `choose-standard.tsx` screen. The home screen
  (`app/(tabs)/index.tsx`) redirects to it when `me.standardId == null`.
- **`studentProfiles`** holds only `userId` (PK) + `standardId` (NOT NULL) +
  timestamps. No student personal fields, no parent data, no verified flag.
- **No email sending exists.** Better Auth has a `verification` table but no
  send callbacks are configured; nothing is ever delivered.
- **Content is already standard-gated** server-side (queries filter by the
  student's `standardId`) and client-side (redirect when no standard).

## 3. Decisions (locked during brainstorming)

| Topic | Decision |
| --- | --- |
| Auth identity | Email/password stays the login credential. The wizard + parent-email OTP is a **one-time verification gate** after signup. |
| OTP channel | **Email OTP now**, sent to the **parent's email**. Code and UI carry a "switching to mobile-number OTP soon" note. Delivery abstracted so the SMS swap is a one-file change. |
| Email transport | **Resend.** Dev with no API key falls back to logging the OTP to the server console. |
| Fields collected | **All listed fields except profile photo** (see §9). |
| Wizard state | **Local-storage draft** (on-device). Closing/reopening the app resumes at the right step with fields pre-filled. Committed to the backend at the OTP step. |
| Editing later | All student + parent details are **editable from the Profile screen** after onboarding. |

## 4. Data model changes

### 4.1 Extend `studentProfiles` (additive, nullable — safe migration)

```
studentProfiles
  userId       text PK  (existing)
  standardId   uuid NOT NULL  (existing)
  fullName     text NULL      (new)
  dob          date NULL      (new)
  gender       text NULL      (new)  -- 'male' | 'female' | 'other'
  schoolName   text NULL      (new)
  section      text NULL      (new)
  rollNumber   text NULL      (new)
  createdAt / updatedAt  (existing)
```

Note: `standardId` remains NOT NULL, so the profile row is created at the
student-details step (when a standard is chosen), consistent with today.

### 4.2 New `parentDetails` table (1:1 by `userId`)

```
parentDetails
  userId        text PK → user.id (cascade)
  name          text NOT NULL
  relationship  text NOT NULL          -- 'father' | 'mother' | 'guardian'
  email         text NOT NULL          -- OTP recipient
  mobile        text NOT NULL          -- future OTP channel + contact
  altContact    text NULL
  otpCodeHash   text NULL              -- hashed OTP, never plaintext
  otpExpiresAt  timestamptz NULL
  otpAttempts   integer NOT NULL default 0
  otpLastSentAt timestamptz NULL       -- for send throttling
  verifiedAt    timestamptz NULL       -- set on successful verify
  createdAt / updatedAt
```

## 5. Onboarding state (derived, no status column)

`getMe` computes `nextStep` to avoid a drift-prone status field:

- no `studentProfiles` row (or `standardId` null) → `student`
- `studentProfiles` exists but no `parentDetails` → `parent`
- `parentDetails` exists but `verifiedAt` null → `otp`
- else → `complete`

Response gains:

```ts
onboarding: {
  nextStep: 'student' | 'parent' | 'otp' | 'complete';
  complete: boolean;
}
```

Plus the saved student + parent detail objects (for prefill / Profile editing).

## 6. Backend API

New / changed endpoints (all under `requireAuth`):

| Method + path | Purpose |
| --- | --- |
| `GET /api/student/me` | Extended: adds `onboarding`, student detail fields, parent details. |
| `POST /api/student/me/onboarding` | Idempotent upsert of student profile + parent details (unverified). Called when the parent taps "Send code". |
| `POST /api/student/me/parent/otp/send` | Generate 6-digit code, hash + store, set expiry, email it. Rate-limited via `otpLastSentAt`. |
| `POST /api/student/me/parent/otp/verify` | Validate code + attempts + expiry → set `verifiedAt`. |
| `PATCH /api/student/me/profile` | Edit student detail fields (from Profile screen). |
| `PATCH /api/student/me/parent` | Edit parent detail fields (from Profile screen). Changing `email` triggers re-verification of the new address (see §8). |

Existing `POST /api/student/me/standard` (setMyStandard) is retained for the
"change standard later" path from Profile.

### Content gating (server-side)

Content endpoints (`listSubjects`, `listChapters`, `getChapterDetail`,
`getTopicDetail`, `getTestDetail`, `submitTest`, `getPracticeDetail`) gain a
`requireVerified` guard returning **403** with a machine-readable code
(e.g. `ONBOARDING_INCOMPLETE`) until `nextStep === 'complete'`. This is defense
in depth behind the frontend gate.

## 7. OTP mechanics

- 6-digit numeric code.
- Stored **hashed** (`otpCodeHash`) — never plaintext at rest.
- Expiry ~10 minutes (`otpExpiresAt`).
- **Verify attempts** capped (e.g. 5) via `otpAttempts`; exhausting them forces
  a resend.
- **Send throttle** via `otpLastSentAt` (e.g. 60s between sends, daily cap).
- Delivered through a `Mailer` interface:
  - `ResendMailer` (prod): `RESEND_API_KEY` + verified from-address.
  - Dev fallback: if no key, log the code to the server console.
- The interface mirrors a future `OtpChannel` so swapping to SMS is one file.

## 8. Frontend

### Routes

New `app/(onboarding)/` group:

- `_layout.tsx` — onboarding guard + step progress header.
- `student-details.tsx` — student fields + standard picker (absorbs
  `choose-standard`).
- `parent-details.tsx` — parent fields.
- `verify-otp.tsx` — 6-digit entry, resend, "mobile OTP coming soon" note.

`choose-standard.tsx` remains reachable from Profile for changing standard later.

### Onboarding guard

A single guard (in the onboarding layout / a wrapper around tabs) reads
`getMe().onboarding.nextStep`:

- `complete` → allow `(tabs)`.
- otherwise → route to the matching onboarding screen.

Brand-new users (no backend profile yet) start at `student`; the wizard advances
`student → parent` using the **local draft**, committing to the backend only at
the OTP step. Legacy users (profile + standard already set, no parent details)
resume at `parent`.

### Local draft persistence

- Student + parent form values persist to on-device storage (AsyncStorage) as
  the user types/advances, keyed per user.
- On app open, the draft rehydrates and the user resumes mid-wizard.
- On successful OTP verify, the draft is **cleared**.

### Profile editing

The Profile screen gains an **edit** affordance for student details and parent
details, reusing the same form components via a shared, controlled form:

- Save student edits → `PATCH /api/student/me/profile`.
- Save parent edits → `PATCH /api/student/me/parent`.
- Changing the **parent email** re-sends an OTP to confirm the new address
  (re-verify that email). Existing content access is **not** re-gated during
  this — an established user isn't locked out for editing contact info.

### Components / style

Reuses the existing `Input` (label, error, keyboard/content-type props) and
`Button` (variants, loading) kit and the login/signup form layout (Keyboard
AvoidingView + ScrollView, header, gapped form section, top error banner).

## 9. Fields collected

### Student details (screen 1)

| Field | Required | Notes |
| --- | --- | --- |
| Full name | ✅ | Pre-filled from signup, editable |
| Standard / Grade | ✅ | Existing picker, folded in |
| Date of birth | ⬜ | |
| Gender | ⬜ | male / female / other |
| School name | ⬜ | |
| Section / Division | ⬜ | |
| Roll number | ⬜ | |

### Parent / guardian details (screen 2)

| Field | Required | Notes |
| --- | --- | --- |
| Parent full name | ✅ | |
| Relationship | ✅ | father / mother / guardian |
| Parent email | ✅ | Receives the OTP now |
| Parent mobile number | ✅ | Future OTP channel |
| Alternate contact number | ⬜ | |

Profile photo is intentionally out of scope.

## 10. Existing users / migration

- Additive nullable columns on `studentProfiles` + new `parentDetails` table via
  a Drizzle migration. No destructive changes.
- Legacy students (profile + standard set, no parent details) are routed to
  `parent-details` on next login, then OTP. New optional student fields stay null
  until edited. No data loss.

## 11. Security & privacy

- OTP hashed at rest; attempts + send throttling to resist brute force / spam.
- Parent PII (email, mobile) lives in the local draft only until onboarding
  completes, then the draft is cleared. Stored on-device via AsyncStorage
  (not secure-store, as it's non-credential form data).
- Content endpoints enforce `requireVerified` server-side.

## 12. Out of scope / future

- SMS OTP (the "mobile soon" swap) — behind the `OtpChannel` interface.
- Nuanced re-verification policies beyond parent-email change.
- Multi-child / multi-standard per account.

## 13. Manual follow-ups (before real email sending works)

- Create a **Resend** account, add and verify a sender domain, set
  `RESEND_API_KEY` and the from-address in the backend prod env.
- Until then, dev uses the console-log fallback. (Track alongside existing
  audit follow-ups.)

## 14. Testing

- Backend: unit tests for OTP generate/hash/verify/expiry/attempts + throttle;
  endpoint tests for onboarding upsert, verify success/failure, and the
  `requireVerified` guard (403 before complete, 200 after).
- Frontend: wizard step routing from `nextStep`; local draft persist/rehydrate/
  clear; Profile edit round-trips.
