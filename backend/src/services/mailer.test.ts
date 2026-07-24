import { describe, expect, it, vi } from 'vitest';

import { ConsoleMailer } from './mailer.js';

describe('ConsoleMailer', () => {
  it('logs a password reset code under a distinct prefix', async () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    await new ConsoleMailer().sendPasswordResetOtp('student@example.com', '123456');
    expect(spy).toHaveBeenCalledWith('[RESET OTP] (dev) code for student@example.com: 123456');
    spy.mockRestore();
  });

  it('keeps the parent verification code on its own prefix', async () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    await new ConsoleMailer().sendOtp('parent@example.com', '654321');
    expect(spy).toHaveBeenCalledWith('[OTP] (dev) code for parent@example.com: 654321');
    spy.mockRestore();
  });
});
