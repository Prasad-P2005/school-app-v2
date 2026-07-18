import { randomBytes, randomInt, scryptSync, timingSafeEqual } from 'node:crypto';

/** A 6-digit, zero-padded numeric OTP (e.g. "004271"). */
export function generateOtpCode(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, '0');
}

/** Random per-code salt (hex). */
export function makeSalt(): string {
  return randomBytes(16).toString('hex');
}

/** Deterministic scrypt hash (hex) of a code under a salt. */
export function hashOtp(code: string, salt: string): string {
  return scryptSync(code, salt, 32).toString('hex');
}

/** Constant-time comparison of a candidate code against a stored hash. */
export function verifyOtp(code: string, salt: string, expectedHash: string): boolean {
  const actual = Buffer.from(hashOtp(code, salt), 'hex');
  const expected = Buffer.from(expectedHash, 'hex');
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}
