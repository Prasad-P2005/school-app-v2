import { describe, expect, it, vi } from 'vitest';

import type { Mailer } from '../services/mailer.js';
import { DEV_FIXED_OTP, createSendVerificationOTP, getFixedOtp, resolveFixedOtp } from './auth.js';

/**
 * The fixed OTP is a deliberate authentication hole for testing convenience:
 * anyone who knows the constant can reset any account whose email they know.
 *
 * It is held shut by TWO independent keys — `NODE_ENV === 'development'` AND
 * `ALLOW_FIXED_OTP === true` — so every combination of those keys gets a test,
 * not just the one this process happens to run under.
 */
describe('development fixed OTP', () => {
  it('is not active in this (non-development) test process', () => {
    expect(process.env.NODE_ENV).not.toBe('development');
    expect(getFixedOtp()).toBeUndefined();
  });

  it('requires BOTH keys: development AND the explicit opt-in', () => {
    expect(resolveFixedOtp('development', true)).toBe(DEV_FIXED_OTP);
  });

  it('is inactive when the opt-in is missing, even in development', () => {
    // The whole point of the second key: a `.env` that still says
    // NODE_ENV=development on a deployed box is no longer enough on its own.
    expect(resolveFixedOtp('development', false)).toBeUndefined();
  });

  it('is inactive outside development even with the opt-in set', () => {
    for (const nodeEnv of ['test', 'production', 'staging', '']) {
      expect(resolveFixedOtp(nodeEnv, true)).toBeUndefined();
      expect(resolveFixedOtp(nodeEnv, false)).toBeUndefined();
    }
  });

  it('exposes the constant so the value is greppable and easy to remove', () => {
    expect(DEV_FIXED_OTP).toBe('123456');
  });
});

/**
 * `sendVerificationOTP`'s `type !== 'forget-password'` early return is the real
 * security boundary around the emailOTP plugin's other routes (verify-email,
 * request-email-change, change-email): they stay inert only because no OTP of
 * any other type is ever delivered. Pin both halves of that guard.
 */
describe('sendVerificationOTP type routing', () => {
  function fakeMailer() {
    return {
      sendOtp: vi.fn<Mailer['sendOtp']>(async () => {}),
      sendPasswordResetOtp: vi.fn<Mailer['sendPasswordResetOtp']>(async () => {}),
    } satisfies Mailer;
  }

  it('sends a forget-password code via the password-reset mail, not the generic one', async () => {
    const mailer = fakeMailer();
    await createSendVerificationOTP(mailer)({
      email: 'student@example.com',
      otp: '654321',
      type: 'forget-password',
    });
    expect(mailer.sendPasswordResetOtp).toHaveBeenCalledExactlyOnceWith('student@example.com', '654321');
    expect(mailer.sendOtp).not.toHaveBeenCalled();
  });

  it('delivers nothing for any other OTP type', async () => {
    for (const type of ['sign-in', 'email-verification', 'change-email'] as const) {
      const mailer = fakeMailer();
      await createSendVerificationOTP(mailer)({ email: 'student@example.com', otp: '654321', type });
      expect(mailer.sendPasswordResetOtp, `type=${type} must not send mail`).not.toHaveBeenCalled();
      expect(mailer.sendOtp, `type=${type} must not send mail`).not.toHaveBeenCalled();
    }
  });
});
