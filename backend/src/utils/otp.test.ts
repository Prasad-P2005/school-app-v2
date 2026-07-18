import { describe, expect, it } from 'vitest';

import { generateOtpCode, hashOtp, makeSalt, verifyOtp } from './otp.js';

describe('otp helper', () => {
  it('generates a 6-digit numeric code', () => {
    for (let i = 0; i < 50; i += 1) {
      expect(generateOtpCode()).toMatch(/^\d{6}$/);
    }
  });

  it('hashes deterministically for the same code + salt', () => {
    const salt = makeSalt();
    expect(hashOtp('123456', salt)).toBe(hashOtp('123456', salt));
  });

  it('produces different hashes for different salts', () => {
    expect(hashOtp('123456', makeSalt())).not.toBe(hashOtp('123456', makeSalt()));
  });

  it('verifies a correct code and rejects a wrong one', () => {
    const salt = makeSalt();
    const hash = hashOtp('654321', salt);
    expect(verifyOtp('654321', salt, hash)).toBe(true);
    expect(verifyOtp('000000', salt, hash)).toBe(false);
  });
});
