import * as SecureStore from 'expo-secure-store';

import type { OnboardingStep, ParentDetailsInput, StudentDetailsInput, StudentProfile } from './types';

const DRAFT_KEY = 'edzy.onboarding_draft';
const webStorage = typeof globalThis.localStorage === 'undefined' ? null : globalThis.localStorage;

export interface OnboardingDraft {
  student: Partial<StudentDetailsInput>;
  parent: Partial<ParentDetailsInput>;
}

/** Route for each pre-complete onboarding step. */
export const STEP_ROUTES: Record<Exclude<OnboardingStep, 'complete'>, string> = {
  student: '/(onboarding)/student-details',
  parent: '/(onboarding)/parent-details',
  otp: '/(onboarding)/verify-otp',
};

function readRaw(): string | null {
  try {
    return webStorage ? webStorage.getItem(DRAFT_KEY) : SecureStore.getItem(DRAFT_KEY);
  } catch {
    return null;
  }
}

export function loadDraft(): OnboardingDraft {
  const raw = readRaw();
  if (!raw) return { student: {}, parent: {} };
  try {
    const parsed = JSON.parse(raw) as OnboardingDraft;
    return { student: parsed.student ?? {}, parent: parsed.parent ?? {} };
  } catch {
    return { student: {}, parent: {} };
  }
}

export function saveDraft(draft: OnboardingDraft): void {
  try {
    const value = JSON.stringify(draft);
    if (webStorage) webStorage.setItem(DRAFT_KEY, value);
    else SecureStore.setItem(DRAFT_KEY, value);
  } catch {
    // Best-effort; the wizard still works from in-memory state this session.
  }
}

export function clearDraft(): void {
  try {
    if (webStorage) webStorage.removeItem(DRAFT_KEY);
    else void SecureStore.deleteItemAsync(DRAFT_KEY);
  } catch {
    // Ignore cleanup failures.
  }
}

/**
 * Where to resume the wizard. The backend is authoritative once data is
 * committed (parent/otp/complete). Before commit (backend says 'student'),
 * fall back to the local draft so a half-filled wizard resumes correctly.
 *
 * The draft can only advance the step for an account that has never committed
 * parent details. Once a parent row exists, a stale draft left on the device
 * would skip a student whose standard went missing straight past the step that
 * actually needs them — see the gate, which handles the verified case entirely.
 */
export function resolveStartStep(
  me: StudentProfile,
  draft: OnboardingDraft,
): Exclude<OnboardingStep, 'complete'> {
  const backend = me.onboarding.nextStep;
  // An admin has no parent, so the backend never asks them for one and both
  // 'parent' and 'otp' are dead ends: the OTP screen refuses to mail a code to
  // an address that was never collected. A stale draft must not push them
  // there either. Defensive — the gate sends an admin to the standard picker
  // before this runs.
  if (me.isAdmin) return 'student';
  if (backend === 'parent' || backend === 'otp') return backend;
  if (backend === 'complete') return 'otp'; // caller checks `complete` first; defensive only
  const studentDone = Boolean(draft.student.standardId && draft.student.fullName?.trim());
  return studentDone && !me.parent ? 'parent' : 'student';
}
