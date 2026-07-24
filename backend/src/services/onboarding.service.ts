import type { z } from 'zod';
import { env } from '../config/env.js';
import { NotFoundError, TooManyRequestsError, ValidationError } from '../errors/app-error.js';
import { parentRepository } from '../repositories/parent.repository.js';
import { studentRepository } from '../repositories/student.repository.js';
import { maskEmail } from '../utils/mask.js';
import { hashOtp, makeSalt, verifyOtp } from '../utils/otp.js';
import type { onboardingSchema, parentDetailsSchema, studentDetailsSchema } from '../validators/onboarding.validator.js';
import { getMailer } from './mailer.js';
import { studentService } from './student.service.js';

type OnboardingInput = z.infer<typeof onboardingSchema>;
type StudentDetailsInput = z.infer<typeof studentDetailsSchema>;
type ParentDetailsInput = z.infer<typeof parentDetailsSchema>;

const mailer = getMailer();

async function assertStandardExists(standardId: string): Promise<void> {
  const standard = await studentRepository.findStandard(standardId);
  if (!standard) throw new NotFoundError('Standard not found');
}

export const onboardingService = {
  async saveOnboarding(userId: string, input: OnboardingInput) {
    await assertStandardExists(input.student.standardId);
    await studentRepository.upsertProfileDetails(userId, input.student);
    await parentRepository.upsert(userId, input.parent);
    return studentService.getMe(userId);
  },

  async sendOtp(userId: string): Promise<{ sentTo: string; devCode?: string }> {
    const parent = await parentRepository.find(userId);
    if (!parent) throw new ValidationError('Add parent details before requesting a code');
    if (parent.verifiedAt) throw new ValidationError('This account is already verified');

    if (parent.otpLastSentAt) {
      const elapsedMs = Date.now() - parent.otpLastSentAt.getTime();
      const cooldownMs = env.OTP_RESEND_COOLDOWN_SECONDS * 1000;
      if (elapsedMs < cooldownMs) {
        const wait = Math.ceil((cooldownMs - elapsedMs) / 1000);
        throw new TooManyRequestsError(`Please wait ${wait}s before requesting another code`);
      }
    }

    // const code = generateOtpCode();
    const code = "123456";
    const salt = makeSalt();
    const expiresAt = new Date(Date.now() + env.OTP_EXPIRY_MINUTES * 60 * 1000);
    await parentRepository.setOtp(userId, { hash: hashOtp(code, salt), salt, expiresAt, lastSentAt: new Date() });
    await mailer.sendOtp(parent.email, code);

    return {
      sentTo: maskEmail(parent.email),
      devCode: env.NODE_ENV === 'production' ? undefined : code,
    };
  },

  async verifyOtp(userId: string, code: string): Promise<{ verified: true }> {
    const parent = await parentRepository.find(userId);
    if (!parent || !parent.otpCodeHash || !parent.otpSalt || !parent.otpExpiresAt) {
      throw new ValidationError('Request a code first');
    }
    if (Date.now() > parent.otpExpiresAt.getTime()) {
      throw new ValidationError('That code has expired. Request a new one.');
    }
    if (parent.otpAttempts >= env.OTP_MAX_ATTEMPTS) {
      throw new ValidationError('Too many attempts. Request a new code.');
    }
    if (!verifyOtp(code, parent.otpSalt, parent.otpCodeHash)) {
      await parentRepository.incrementAttempts(userId);
      throw new ValidationError('Incorrect code');
    }
    await parentRepository.markVerified(userId);
    return { verified: true };
  },

  async updateStudentDetails(userId: string, input: StudentDetailsInput) {
    await assertStandardExists(input.standardId);
    await studentRepository.upsertProfileDetails(userId, input);
    return studentService.getMe(userId);
  },

  async updateParentDetails(userId: string, input: ParentDetailsInput) {
    const existing = await parentRepository.find(userId);
    if (!existing) throw new NotFoundError('Parent details not found');
    await parentRepository.update(userId, input);
    return studentService.getMe(userId);
  },
};
