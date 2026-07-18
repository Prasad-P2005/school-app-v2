# Onboarding Wizard — SDD Progress Ledger

Plan: docs/superpowers/plans/2026-07-18-onboarding-wizard.md
Mode: subagent-driven, NO GIT (work on main directly, no commits/branches).
Review handoff: reviewers read the exact files each task touched (no git diff).

## Status
- [x] B1: deps + env + vitest + TooManyRequestsError
- [x] B2: schema (parent_details + student_profiles cols) + migration
- [x] B3: OTP crypto helper (TDD)
- [x] B4: mailer (Resend + console fallback) + maskEmail
- [x] B5: parentRepository + findMe extension + upsertProfileDetails
- [x] B6: validators + onboarding service + getMe extension
- [x] B7: controllers + routes + requireVerified gating
- [x] F1: types + api client methods
- [x] F2: onboarding draft storage + step resolver
- [x] F3: ChipSelect + student/parent form components
- [x] F4: onboarding group layout + student & parent screens
- [x] F5: verify-otp screen
- [x] F6: onboarding gate + route registration + index cleanup
- [x] F7: profile editing (edit-student, edit-parent, profile buttons)

## Log
(append one line per completed task)
Task B1: complete (deps+env+vitest+429, typecheck PASS, review clean)
Task B2: complete (migration 0003_dear_gorgon.sql applied, additive-only, review clean)
Task B3: complete (otp helper 4/4 tests, TDD evidence real, review clean; scrypt-param note deferred to app-layer caps in B5/B6)
Task B4: complete (mailer + maskEmail, typecheck PASS, review clean)
Task B5: complete (parentRepository + findMe extension; review Important fixed: markVerified now clears otpLastSentAt; typecheck PASS)
Task B6: complete (validators + onboarding service + getMe extension; all OTP guards + nextStep derivation verified; review clean)
Task B7: complete (controllers + routes + requireVerified; server boots, 401 unauth, all content routes gated; review clean) — BACKEND DONE
Task F1: complete (types + api methods, tsc clean, cross-layer contract exact, review clean)
Task F2: complete (onboarding-draft.ts SecureStore pattern, resolveStartStep correct, tsc clean, review clean)
Task F3: complete (ChipSelect + 2 form components, validation + null-optionals correct, tsc clean, review clean)
Task F4: complete (onboarding group: _layout + student-details + parent-details; submit sequence correct; tsc clean; review clean. Note: router.d.ts hand-edited, regenerates on expo start)
Task F5: complete (verify-otp screen, cancel-safe mount, 429-tolerant, tsc clean, review clean)
Task F6: complete (onboarding gate + route reg + index cleanup; security gate airtight; tsc clean; review clean. NOTE: plan F6 Step 6 end-to-end runtime walkthrough NOT auto-run — verify manually.)
Task F7: complete (edit-student + edit-parent + profile buttons + route reg; tsc clean; review clean; users icon dropped)
ALL 14 TASKS COMPLETE.
Final whole-change review (opus): Ready to merge WITH FIXES. No Critical; contract chain airtight; double-gate holds (server requireVerified is true enforcement).
Final-review fixes applied (1 batched subagent, backend typecheck + frontend tsc both PASS):
- PF1: removed duplicate sendParentOtp from parent-details (verify-otp mount is now sole sender)
- M1: ForbiddenError accepts errors[]; requireVerified 403 now carries {code:'ONBOARDING_INCOMPLETE'} (spec §6)
- M2: devCode prefill guarded on __DEV__
- M4: stale choose-standard comment in app/_layout.tsx updated
Accepted-as-is (documented): I1 (content detail screens at root stack — pre-existing structure, now protected by NEW server gate); gender/relationship as text (Zod-enforced).
STILL MANUAL: end-to-end runtime click-through (plan F6 step 6); Resend account+domain+env for real email.
FEATURE COMPLETE.

## Minor findings for FINAL-REVIEW adjudication
- PF1 (F5, plan-mandated): double sendParentOtp (parent-details + verify-otp mount). Second send hits 60s cooldown → 429 tolerated; one valid code, flow works. Cost: masked-email/dev-devCode don't populate on first arrival. Candidate refinement: send once (move the single send to verify-otp mount; drop it from parent-details).
- F5 M2: devCode prefill has no __DEV__ guard (server is the guard).
- F5 M3: Resend 429 surfaces server message (minor UX wording).
