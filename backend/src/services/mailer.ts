import { Resend } from 'resend';

import { env } from '../config/env.js';

export interface Mailer {
  sendOtp(to: string, code: string): Promise<void>;
  /** Password-reset code for the account owner (distinct from the parent verification code). */
  sendPasswordResetOtp(to: string, code: string): Promise<void>;
}

class ResendMailer implements Mailer {
  private readonly client: Resend;

  constructor(apiKey: string, private readonly from: string) {
    this.client = new Resend(apiKey);
  }

  async sendOtp(to: string, code: string): Promise<void> {
    const { error } = await this.client.emails.send({
      from: this.from,
      to,
      subject: 'Your verification code',
      text: `Your verification code is ${code}. It expires in ${env.OTP_EXPIRY_MINUTES} minutes.`,
    });
    if (error) {
      throw new Error(`Failed to send OTP email: ${error.message}`);
    }
  }

  async sendPasswordResetOtp(to: string, code: string): Promise<void> {
    const { error } = await this.client.emails.send({
      from: this.from,
      to,
      subject: 'Reset your password',
      text:
        `Your password reset code is ${code}. It expires in ${env.OTP_EXPIRY_MINUTES} minutes.\n\n` +
        `If you didn't request this, you can safely ignore this email — your password will not change.`,
    });
    if (error) {
      throw new Error(`Failed to send password reset email: ${error.message}`);
    }
  }
}

/** Dev fallback: no Resend key configured, so log the code instead of sending. */
export class ConsoleMailer implements Mailer {
  async sendOtp(to: string, code: string): Promise<void> {
    // eslint-disable-next-line no-console
    console.log(`[OTP] (dev) code for ${to}: ${code}`);
  }

  async sendPasswordResetOtp(to: string, code: string): Promise<void> {
    // eslint-disable-next-line no-console
    console.log(`[RESET OTP] (dev) code for ${to}: ${code}`);
  }
}

export function getMailer(): Mailer {
  if (env.RESEND_API_KEY && env.RESEND_FROM_EMAIL) {
    return new ResendMailer(env.RESEND_API_KEY, env.RESEND_FROM_EMAIL);
  }
  return new ConsoleMailer();
}
