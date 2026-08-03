import 'dotenv/config';
import { z } from 'zod';

import { isValidFromAddress } from '../utils/email-address.js';

// A safe, non-shared fallback secret used ONLY for local `development`. It is
// long enough to satisfy Better Auth but is explicitly rejected in every other
// environment (see the superRefine guard below), so it can never ship.
const developmentSecret = 'development-only-better-auth-secret-do-not-use-in-prod';

// The placeholder `.env.example` used to ship for BETTER_AUTH_SECRET. It is 48
// characters, so it clears `min(32)`, and it is not `developmentSecret`, so the
// guard below would have accepted it — making "copied .env.example and never
// replaced this line" the one production misconfiguration that boots cleanly.
// `.env.example` now ships it blank, but old copies are already out there, so
// the value stays named here and is rejected outside development for good.
const placeholderSecret = 'change-this-to-a-unique-32-plus-character-secret';

// Treat empty-string env vars (e.g. `BETTER_AUTH_SECRET=` in a .env) as unset so
// the development fallback logic can kick in instead of failing base validation.
const emptyToUndefined = (value: unknown): unknown =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

// As above, but also strips surrounding whitespace from the kept value. Used for
// values pasted into a hosting dashboard, where a stray space or newline rides
// along and would otherwise fail validation for no visible reason.
const trimmedOrUndefined = (value: unknown): unknown => {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
};

const baseEnvSchema = z.object({
  // DELIBERATELY has no default. `development` is the most permissive mode this
  // app has (safe-secret fallback, wildcard-ish CORS fallback, the fixed OTP),
  // so defaulting to it means a deployment that simply forgets to set NODE_ENV
  // silently skips every production guard below. Fail closed instead: no
  // NODE_ENV, no boot.
  NODE_ENV: z.enum(['development', 'test', 'production'], {
    required_error:
      'NODE_ENV must be set explicitly to one of: development, test, production. ' +
      'There is no default — an unset NODE_ENV would otherwise select the most permissive (development) mode.',
    invalid_type_error: 'NODE_ENV must be one of: development, test, production',
  }),
  // Second key for the development fixed OTP (see DEV_FIXED_OTP in auth/auth.ts).
  // Only the exact string `true` enables it, and the superRefine below rejects it
  // outright unless NODE_ENV is `development`.
  ALLOW_FIXED_OTP: z
    .string()
    .optional()
    .transform((value) => value?.trim().toLowerCase() === 'true'),
  PORT: z.coerce.number().int().positive().default(4000),
  HOST: z.string().default('0.0.0.0'),
  DATABASE_URL: z.string().url().optional(),
  // No wildcard default: origins must be explicit. Development supplies a safe
  // localhost fallback below; every other environment must set this explicitly.
  CORS_ORIGIN: z.preprocess(emptyToUndefined, z.string().optional()),
  // No baked-in secret default: development falls back to `developmentSecret`
  // below; all other environments must provide a real secret.
  BETTER_AUTH_SECRET: z.preprocess(emptyToUndefined, z.string().min(32).optional()),
  BETTER_AUTH_URL: z.string().url().default('http://localhost:4000'),
  BETTER_AUTH_ALLOWED_HOSTS: z.string().optional(),
  BETTER_AUTH_TRUSTED_ORIGINS: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
  // No personal-email default: admins must be configured explicitly. Empty by
  // default so a misconfiguration grants nobody admin rather than a real person.
  ADMIN_EMAILS: z.string().default(''),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  UPLOAD_MAX_FILE_SIZE_MB: z.coerce.number().int().positive().default(25),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900000),
  // Per user (see rate-limit.middleware.ts), not per IP. One screen in the app
  // costs 2-4 requests, so 100/15min throttled a single student browsing
  // normally; 600 is ~40 requests a minute sustained, which is still far below
  // anything abusive but leaves ordinary use alone.
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(600),
  AUTH_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900000),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(10),
  UPLOAD_DIR: z.string().default('uploads'),
  LOG_LEVEL: z.string().default('info'),
  RESEND_API_KEY: z.string().optional(),
  // Accepts BOTH sender forms Resend's `from` field takes: a bare
  // `noreply@school.com` and the display-name form `School App
  // <noreply@school.com>`. Validating this as a bare email alone was the wrong
  // contract — Resend's own docs use the display-name form, so the documented,
  // working value failed boot with an unhelpful "Invalid email". The trim also
  // absorbs the whitespace a dashboard paste commonly leaves behind, and a
  // blank value is treated as unset so it falls through to the "credentials are
  // required in production" message rather than the same opaque "Invalid email".
  RESEND_FROM_EMAIL: z.preprocess(
    trimmedOrUndefined,
    z
      .string()
      .refine(isValidFromAddress, {
        message:
          'must be an email address ("noreply@school.com") or a display-name address ("School App <noreply@school.com>")',
      })
      .optional(),
  ),
  OTP_EXPIRY_MINUTES: z.coerce.number().int().positive().default(10),
  OTP_MAX_ATTEMPTS: z.coerce.number().int().positive().default(5),
  OTP_RESEND_COOLDOWN_SECONDS: z.coerce.number().int().positive().default(60),
});

function hasListValue(value: string | undefined): boolean {
  return Boolean(value?.split(',').map((item) => item.trim()).filter(Boolean).length);
}

function isWildcardOrEmpty(value: string | undefined): boolean {
  return !hasListValue(value) || value === '*' || value?.split(',').map((item) => item.trim()).includes('*') === true;
}

/**
 * The full environment schema (base + development fallbacks + cross-field rules).
 * Exported so the rules can be unit-tested against synthetic environments without
 * mutating `process.env` of the running test process.
 */
export const envSchema = baseEnvSchema
  .transform((value) => {
    // Apply development-only safe fallbacks. These are deliberately NOT schema
    // defaults so they can never leak into production/test/staging configs.
    const isDevelopment = value.NODE_ENV === 'development';
    return {
      ...value,
      CORS_ORIGIN:
        value.CORS_ORIGIN ??
        (isDevelopment ? 'http://localhost:8081,http://127.0.0.1:8081' : ''),
      BETTER_AUTH_SECRET:
        value.BETTER_AUTH_SECRET ?? (isDevelopment ? developmentSecret : undefined),
    };
  })
  .superRefine((value, ctx) => {
    // Belt and braces for the development fixed OTP: `getFixedOtp()` already
    // requires BOTH keys, but make the dangerous combination unrepresentable so
    // it cannot exist even for a moment outside local development.
    if (value.ALLOW_FIXED_OTP && value.NODE_ENV !== 'development') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['ALLOW_FIXED_OTP'],
        message:
          'ALLOW_FIXED_OTP may only be true when NODE_ENV=development. It makes every password-reset code the same fixed value.',
      });
    }

    // Everything below applies to ALL non-development environments (production,
    // test, staging, etc.). Only local `development` may use the safe fallbacks.
    if (value.NODE_ENV === 'development') return;

    if (
      !value.BETTER_AUTH_SECRET ||
      value.BETTER_AUTH_SECRET === developmentSecret ||
      value.BETTER_AUTH_SECRET === placeholderSecret
    ) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['BETTER_AUTH_SECRET'], message: 'BETTER_AUTH_SECRET must be an explicit, unique secret outside development' });
    }

    if (isWildcardOrEmpty(value.CORS_ORIGIN)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['CORS_ORIGIN'], message: 'CORS_ORIGIN must list explicit (non-wildcard) origins outside development' });
    }

    // Production-only hard requirements.
    if (value.NODE_ENV !== 'production') return;

    if (!value.DATABASE_URL) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['DATABASE_URL'], message: 'DATABASE_URL is required in production' });
    }

    if (!value.BETTER_AUTH_URL.startsWith('https://')) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['BETTER_AUTH_URL'], message: 'BETTER_AUTH_URL must be HTTPS in production' });
    }

    if (value.GOOGLE_CLIENT_ID && !value.GOOGLE_CLIENT_SECRET) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['GOOGLE_CLIENT_SECRET'], message: 'GOOGLE_CLIENT_SECRET is required when GOOGLE_CLIENT_ID is set' });
    }
    if (value.GOOGLE_CLIENT_SECRET && !value.GOOGLE_CLIENT_ID) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['GOOGLE_CLIENT_ID'], message: 'GOOGLE_CLIENT_ID is required when GOOGLE_CLIENT_SECRET is set' });
    }
    if (value.GITHUB_CLIENT_ID && !value.GITHUB_CLIENT_SECRET) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['GITHUB_CLIENT_SECRET'], message: 'GITHUB_CLIENT_SECRET is required when GITHUB_CLIENT_ID is set' });
    }
    if (value.GITHUB_CLIENT_SECRET && !value.GITHUB_CLIENT_ID) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['GITHUB_CLIENT_ID'], message: 'GITHUB_CLIENT_ID is required when GITHUB_CLIENT_SECRET is set' });
    }

    const hasCloudinary = Boolean(value.CLOUDINARY_CLOUD_NAME && value.CLOUDINARY_API_KEY && value.CLOUDINARY_API_SECRET);
    if (!hasCloudinary) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['CLOUDINARY_CLOUD_NAME'], message: 'Cloudinary credentials are required in production for admin media uploads' });
    }

    // `getMailer()` falls back to the ConsoleMailer whenever either key is
    // missing, and that fallback is silent: the reset endpoint still answers
    // 200 while the code is only printed to stdout and no email is ever sent.
    // Requiring the pair here is what keeps that fallback a development
    // convenience rather than a production outage nobody notices.
    const hasResend = Boolean(value.RESEND_API_KEY && value.RESEND_FROM_EMAIL);
    if (!hasResend) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['RESEND_API_KEY'], message: 'Resend credentials are required in production to deliver password-reset codes' });
    }
  });

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  // Fail closed with a message that names each offending variable, so a missing
  // NODE_ENV reads as "set this" rather than a raw Zod dump.
  const details = parsedEnv.error.issues
    .map((issue) => `  - ${issue.path.join('.') || '(env)'}: ${issue.message}`)
    .join('\n');
  throw new Error(`Invalid environment configuration:\n${details}`);
}

export const env = parsedEnv.data;

export type Env = typeof env;
