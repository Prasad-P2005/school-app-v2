/**
 * In-memory holder for the one verified password-reset OTP in flight.
 *
 * The code is a live single-use credential, so it must not travel as a
 * navigation param: `app.json` sets `web.output: "static"` and `lib/auth.ts`
 * has a web branch, so this app really does run in a browser — where route
 * params are written into the address bar and left behind in history.
 *
 * Module scope carries it across the single hop from verify-reset-code to
 * new-password and nothing further. Deliberately *not* written to SecureStore
 * or localStorage like `onboarding-draft`: persisting it would put the
 * credential straight back on disk, which is the leak we're closing. The cost
 * is that a cold deep-link into new-password finds nothing — that screen
 * redirects back to forgot-password rather than render a form that can only
 * fail.
 */
export interface ResetSession {
  email: string;
  code: string;
}

let pending: ResetSession | null = null;

export function setResetSession(session: ResetSession): void {
  pending = session;
}

export function getResetSession(): ResetSession | null {
  return pending;
}

export function clearResetSession(): void {
  pending = null;
}
