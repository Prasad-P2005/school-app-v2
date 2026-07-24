import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    // `src/config/env.ts` refuses the development fallbacks outside NODE_ENV=development,
    // so tests that import the app must be handed an explicit secret and origin. These
    // values are test-only and never reach a running server.
    env: {
      BETTER_AUTH_SECRET: 'test-only-better-auth-secret-not-used-anywhere-else',
      CORS_ORIGIN: 'http://localhost:8081',
      LOG_LEVEL: 'silent',
      // Vitest forces NODE_ENV=test, and `ALLOW_FIXED_OTP=true` is only legal with
      // NODE_ENV=development — so a developer's local `.env` (which legitimately
      // enables the fixed OTP for manual testing) would otherwise make env
      // validation refuse to boot here. Pin it off: the test suite must exercise
      // the real random-OTP path anyway.
      ALLOW_FIXED_OTP: 'false',
    },
  },
});
