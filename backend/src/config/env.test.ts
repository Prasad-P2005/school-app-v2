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

  /**
   * Regression: a production deploy died at boot with only
   * "RESEND_FROM_EMAIL: Invalid email" because the field was validated as a
   * bare address, while Resend's documented (and widely copied) sender value is
   * the display-name form. The env var was set correctly; the schema was wrong.
   */
  describe('RESEND_FROM_EMAIL accepts every sender form Resend accepts', () => {
    const productionBase = {
      NODE_ENV: 'production',
      DATABASE_URL: 'postgres://user:pass@localhost:5432/app',
      BETTER_AUTH_URL: 'https://api.example.com',
      BETTER_AUTH_SECRET: 'a-real-unique-secret-value-that-is-long-enough',
      CORS_ORIGIN: 'https://app.example.com',
      CLOUDINARY_CLOUD_NAME: 'cloud',
      CLOUDINARY_API_KEY: 'key',
      CLOUDINARY_API_SECRET: 'secret',
      RESEND_API_KEY: 're_key',
    };

    function parseWithFrom(value: string | undefined) {
      return envSchema.safeParse({ ...productionBase, RESEND_FROM_EMAIL: value });
    }

    it('accepts a bare address', () => {
      expect(parseWithFrom('noreply@school.com').success).toBe(true);
    });

    it('accepts the display-name form used throughout Resend documentation', () => {
      const result = parseWithFrom('School App <noreply@school.com>');
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.RESEND_FROM_EMAIL).toBe('School App <noreply@school.com>');
      }
    });

    it('accepts a quoted display name', () => {
      expect(parseWithFrom('"Springfield High" <noreply@school.com>').success).toBe(true);
    });

    it('tolerates the whitespace a dashboard paste leaves behind', () => {
      const result = parseWithFrom('  noreply@school.com\n');
      expect(result.success).toBe(true);
      if (result.success) expect(result.data.RESEND_FROM_EMAIL).toBe('noreply@school.com');
    });

    it('still rejects a genuinely malformed address, and says what is accepted', () => {
      const result = parseWithFrom('not-an-email');
      expect(result.success).toBe(false);
      expect(issuePaths(result)).toContain('RESEND_FROM_EMAIL');
      if (!result.success) {
        const message = result.error.issues.find(
          (issue) => issue.path[0] === 'RESEND_FROM_EMAIL',
        )?.message;
        expect(message).toMatch(/display-name address/);
      }
    });

    it('treats a blank value as unset, reporting the actionable missing-credentials error', () => {
      // Previously a blank string produced the same opaque "Invalid email" as a
      // malformed one, pointing the operator at the wrong problem entirely.
      const result = parseWithFrom('');
      expect(result.success).toBe(false);
      expect(issuePaths(result)).toEqual(['RESEND_API_KEY']);
    });
  });
});
