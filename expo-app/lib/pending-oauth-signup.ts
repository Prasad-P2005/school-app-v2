/**
 * In-memory flag marking that the current Better Auth session came from an
 * intentional OAuth signup in the student app. It drives the root auth gate to
 * open the password setup screen once before the student reaches the tabs,
 * regardless of whether a password was pre-filled on the signup form.
 *
 * Like `pending-password`, this is deliberately not persisted. A cold reload
 * loses the flag, which is acceptable: the student can still set a password
 * later from the profile screen.
 */
let pending = false;

export function setPendingOAuthSignup(): void {
  pending = true;
}

export function getPendingOAuthSignup(): boolean {
  return pending;
}

export function clearPendingOAuthSignup(): void {
  pending = false;
}
