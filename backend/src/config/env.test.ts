import { describe, expect, it } from 'vitest';

import { envSchema } from './env.js';

/**
 * These exercise the schema against synthetic environments — the real
 * `process.env` of the test run is never mutated, so the assertions hold on any
 * machine.
 *
 * What is being pinned here is fail-closed behaviour: the two config mistakes
 * that would silently enable the fixed password-reset OTP (see DEV_FIXED_OTP in
 * auth/auth.ts) must both be refused at boot rather than tolerated.
 */

function issuePaths(result: ReturnType<typeof envSchema.safeParse>): string[] {
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
}

describe('env schema', () => {
  describe('NODE_ENV is fail-closed', () => {
    it('refuses to parse when NODE_ENV is missing', () => {
      // Previously this defaulted to `development`, silently selecting the most
      // permissive mode (safe-secret fallback, dev CORS fallback, fixed OTP) for
      // any deployment that forgot to set it.
      const result = envSchema.safeParse({ PORT: '4000' });
      expect(result.success).toBe(false);
      expect(issuePaths(result)).toContain('NODE_ENV');
      if (!result.success) {
        const message = result.error.issues.find((issue) => issue.path[0] === 'NODE_ENV')?.message;
        expect(message).toMatch(/NODE_ENV must be set explicitly/);
      }
    });

    it('refuses an unknown NODE_ENV value', () => {
      const result = envSchema.safeParse({ NODE_ENV: 'staging' });
      expect(result.success).toBe(false);
      expect(issuePaths(result)).toContain('NODE_ENV');
    });

    it('accepts an explicit development environment', () => {
      const result = envSchema.safeParse({ NODE_ENV: 'development' });
      expect(result.success).toBe(true);
    });
  });

  describe('ALLOW_FIXED_OTP', () => {
    it('defaults to false when unset', () => {
      const result = envSchema.safeParse({ NODE_ENV: 'development' });
      expect(result.success).toBe(true);
      if (result.success) expect(result.data.ALLOW_FIXED_OTP).toBe(false);
    });

    it('is false for an empty value', () => {
      const result = envSchema.safeParse({ NODE_ENV: 'development', ALLOW_FIXED_OTP: '' });
      expect(result.success).toBe(true);
      if (result.success) expect(result.data.ALLOW_FIXED_OTP).toBe(false);
    });

    it('is false for anything that is not literally "true"', () => {
      for (const value of ['1', 'yes', 'on', 'false', 'TRUEISH']) {
        const result = envSchema.safeParse({ NODE_ENV: 'development', ALLOW_FIXED_OTP: value });
        expect(result.success).toBe(true);
        if (result.success) expect(result.data.ALLOW_FIXED_OTP).toBe(false);
      }
    });

    it('is true only for an explicit "true" in development', () => {
      const result = envSchema.safeParse({ NODE_ENV: 'development', ALLOW_FIXED_OTP: 'true' });
      expect(result.success).toBe(true);
      if (result.success) expect(result.data.ALLOW_FIXED_OTP).toBe(true);
    });

    it('refuses to boot when enabled outside development', () => {
      for (const nodeEnv of ['test', 'production']) {
        const result = envSchema.safeParse({
          NODE_ENV: nodeEnv,
          ALLOW_FIXED_OTP: 'true',
          // Satisfy the other non-development requirements so the ALLOW_FIXED_OTP
          // issue is the one being proved, not a side effect of a missing secret.
          BETTER_AUTH_SECRET: 'a-real-unique-secret-value-that-is-long-enough',
          CORS_ORIGIN: 'https://app.example.com',
          DATABASE_URL: 'postgres://user:pass@localhost:5432/app',
          BETTER_AUTH_URL: 'https://api.example.com',
          CLOUDINARY_CLOUD_NAME: 'cloud',
          CLOUDINARY_API_KEY: 'key',
          CLOUDINARY_API_SECRET: 'secret',
          RESEND_API_KEY: 're_key',
          RESEND_FROM_EMAIL: 'no-reply@example.com',
        });
        expect(result.success).toBe(false);
        expect(issuePaths(result)).toEqual(['ALLOW_FIXED_OTP']);
      }
    });
  });
});
