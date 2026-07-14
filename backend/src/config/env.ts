import 'dotenv/config';
import { z } from 'zod';

const developmentSecret = 'development-better-auth-secret-please-change-this-value';

const baseEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  HOST: z.string().default('0.0.0.0'),
  DATABASE_URL: z.string().url().optional(),
  CORS_ORIGIN: z.string().default('*'),
  BETTER_AUTH_SECRET: z.string().min(32).default(developmentSecret),
  BETTER_AUTH_URL: z.string().url().default('http://localhost:4000'),
  BETTER_AUTH_ALLOWED_HOSTS: z.string().optional(),
  BETTER_AUTH_TRUSTED_ORIGINS: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
  ADMIN_EMAILS: z.string().default('admin@example.com,prasad.solithix@gmail.com'),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  UPLOAD_MAX_FILE_SIZE_MB: z.coerce.number().int().positive().default(100),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
  UPLOAD_DIR: z.string().default('uploads'),
  LOG_LEVEL: z.string().default('info'),
});

function hasListValue(value: string | undefined): boolean {
  return Boolean(value?.split(',').map((item) => item.trim()).filter(Boolean).length);
}

export const env = baseEnvSchema.superRefine((value, ctx) => {
  if (value.NODE_ENV !== 'production') return;

  if (!value.DATABASE_URL) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['DATABASE_URL'], message: 'DATABASE_URL is required in production' });
  }

  if (value.CORS_ORIGIN === '*' || !hasListValue(value.CORS_ORIGIN)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['CORS_ORIGIN'], message: 'Set explicit comma-separated origins in production' });
  }

  if (value.BETTER_AUTH_SECRET === developmentSecret) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['BETTER_AUTH_SECRET'], message: 'Set a unique production Better Auth secret' });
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
}).parse(process.env);

export type Env = typeof env;
