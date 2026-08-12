/**
 * In-memory holder for a password captured on the Google signup form but not
 * yet linked to the Better Auth user. It survives only the redirect from the
 * OAuth browser hand-off until the password screen spends it. Like
 * `reset-session`, it is deliberately not persisted: putting a new password on
 * disk before the account exists would leak a credential the user never
 * finished linking.
 */
let pending: string | null = null;

export function setPendingPassword(password: string): void {
  pending = password;
}

export function getPendingPassword(): string | null {
  return pending;
}

export function clearPendingPassword(): void {
  pending = null;
}
