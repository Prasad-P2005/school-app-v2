import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { expo } from '@better-auth/expo';
import { betterAuth } from 'better-auth';
import { bearer, emailOTP } from 'better-auth/plugins';

import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { db } from '../db/index.js';
import { account, session, user, verification } from '../db/schema/index.js';
import { getMailer, type Mailer } from '../services/mailer.js';

function parseList(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0 && item !== '*');
}

function getOrigin(value: string): string | null {
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

function getHost(value: string): string | null {
  try {
    return new URL(value).host;
  } catch {
    return null;
  }
}

function getBackendHostFromClientOrigin(origin: string): string | null {
  try {
    const url = new URL(origin);
    return url.hostname + ':' + env.PORT;
  } catch {
    return null;
  }
}

function getExpoOriginFromClientOrigin(origin: string): string | null {
  try {
    const url = new URL(origin);
    return 'exp://' + url.host;
  } catch {
    return null;
  }
}

const corsOrigins = parseList(env.CORS_ORIGIN);
const configuredTrustedOrigins = parseList(env.BETTER_AUTH_TRUSTED_ORIGINS);
const configuredAllowedHosts = parseList(env.BETTER_AUTH_ALLOWED_HOSTS);
const fallbackAuthHost = getHost(env.BETTER_AUTH_URL);
const isProduction = env.NODE_ENV === 'production';

const trustedOrigins = Array.from(
  new Set(
    [
      getOrigin(env.BETTER_AUTH_URL),
      ...corsOrigins,
      ...configuredTrustedOrigins,
      ...(isProduction
        ? []
        : [
          'edzy://',
          'edzy-admin://',
          'exp://',
          'http://localhost:8081',
          'http://127.0.0.1:8081',
          ...corsOrigins.map(getExpoOriginFromClientOrigin),
        ]),
    ].filter((origin): origin is string => Boolean(origin)),
  ),
);

const allowedAuthHosts = Array.from(
  new Set(
    [
      fallbackAuthHost,
      ...configuredAllowedHosts,
      ...(isProduction
        ? []
        : ['localhost:' + env.PORT, '127.0.0.1:' + env.PORT, ...corsOrigins.map(getBackendHostFromClientOrigin)]),
    ].filter((host): host is string => Boolean(host)),
  ),
);

const mailer = getMailer();

/**
 * Fixed password-reset code used while the app is in testing, so a tester never
 * has to go fetch a fresh code between attempts.
 *
 * SAFETY — TWO INDEPENDENT KEYS, both required:
 *   1. `NODE_ENV === 'development'`, and
 *   2. `ALLOW_FIXED_OTP=true` — a separate, explicit opt-in that defaults to false.
 *
 * Either one missing means `getFixedOtp()` returns `undefined` and Better Auth falls
 * back to its real random generator (`generateOTP(...) || defaultOTPGenerator(opts)`).
 * `NODE_ENV` alone was not enough: it has no default any more (see config/env.ts) but
 * a copied-and-edited `.env` could still carry `NODE_ENV=development` into a real
 * deployment, and that single mistake would make every account's reset code identical.
 * `config/env.ts` additionally refuses to boot if `ALLOW_FIXED_OTP=true` is combined
 * with any non-development `NODE_ENV`, so the dangerous pair cannot even be configured.
 *
 * This is a deliberate hole in authentication — anyone who knows this constant can take
 * over any account whose email they know. Delete this and the `generateOTP` wiring below
 * once testing is over.
 */
export const DEV_FIXED_OTP = '123456';

/**
 * Pure form of the fixed-OTP gate, kept separate so both keys can be exercised in
 * tests without mutating the already-parsed process environment.
 */
export function resolveFixedOtp(nodeEnv: string, allowFixedOtp: boolean): string | undefined {
  return nodeEnv === 'development' && allowFixedOtp ? DEV_FIXED_OTP : undefined;
}

/**
 * The fixed code only when BOTH `NODE_ENV=development` and `ALLOW_FIXED_OTP=true`;
 * `undefined` (real random code) in every other combination.
 */
export function getFixedOtp(): string | undefined {
  return resolveFixedOtp(env.NODE_ENV, env.ALLOW_FIXED_OTP);
}

if (getFixedOtp()) {
  // Loud on every boot: this is an account-takeover hole held shut only by two env
  // vars, so make it impossible to run without noticing.
  // eslint-disable-next-line no-console
  console.warn(
    `[auth] DEVELOPMENT MODE (NODE_ENV=development + ALLOW_FIXED_OTP=true): every email ` +
      `OTP is fixed to ${DEV_FIXED_OTP}. Never run this build against production data.`,
  );
}

/**
 * Routes an emailOTP delivery request to the right mailer method.
 *
 * SECURITY BOUNDARY — this is the real one. The emailOTP plugin also mounts
 * `/email-otp/verify-email`, `/email-otp/request-email-change`,
 * `/email-otp/change-email` and the deprecated `/forget-password/email-otp` alias,
 * and `app.ts`'s 404 blocklist does NOT cover them. They are harmless only because
 * this `type !== 'forget-password'` guard means no OTP of any other type is ever
 * delivered to anyone — an attacker can make the server mint a code, but never
 * receive one. (`request-email-change` does still WRITE a `change-email:<email>`
 * verification row before this guard runs; without the guard that row would become
 * a usable email-takeover code.) Do not "simplify" this early return away, and do
 * not add another mailer branch here without re-checking every route the plugin
 * mounts.
 *
 * Exported as a factory so the routing can be tested against a fake mailer.
 */
export function createSendVerificationOTP(target: Mailer) {
  return async function sendVerificationOTP({
    email,
    otp,
    type,
  }: {
    email: string;
    otp: string;
    type: 'sign-in' | 'email-verification' | 'forget-password' | 'change-email';
  }): Promise<void> {
    if (type !== 'forget-password') return;
    await target.sendPasswordResetOtp(email, otp);
  };
}

/**
 * Better Auth instance for all authentication (students and admins).
 *
 * In production, set BETTER_AUTH_URL to the public backend URL and optionally
 * BETTER_AUTH_ALLOWED_HOSTS for additional accepted callback hosts. Development
 * keeps dynamic localhost/LAN support for Expo Go and web testing.
 */
export const auth = betterAuth({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  trustedOrigins,
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: { user, session, account, verification },
  }),
  emailAndPassword: {
    enabled: true,
    // A reset is what a user does when someone else has their phone or token.
    // Without this, Better Auth leaves every existing session alive — sessions
    // last 7 days with rolling refresh and the bearer token is persisted on the
    // device, so the attacker keeps access and the reset remediates nothing.
    revokeSessionsOnPasswordReset: true,
  },
  // Seeded admin credential users and email/password student signups must be
  // linkable to Google on first OAuth login. Trusting Google alone is no longer
  // enough: Better Auth now also requires the local row's emailVerified to be
  // true by default, and email/password signup leaves it false. Google is a
  // trusted provider and always returns a verified email, so we opt out of the
  // local-verification gate to let the link proceed (Better Auth then promotes
  // the local row to emailVerified true).
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ['google'],
      requireLocalEmailVerified: false,
    },
  },
  session: {
    // Explicit 7-day session lifetime with a rolling 1-day refresh window.
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  advanced: {
    // Only send Secure cookies over HTTPS in production; keep them usable over
    // plain HTTP during local development.
    useSecureCookies: isProduction,
    defaultCookieAttributes: {
      httpOnly: true,
      // Cross-site auth (web admin + native Expo clients) needs SameSite=None in
      // production, which requires Secure. Locally use Lax so cookies work over
      // http://localhost without Secure.
      sameSite: isProduction ? 'none' : 'lax',
      secure: isProduction,
    },
    // TIMING ORACLE — this is what keeps the enumeration masking honest.
    // Without a handler here, Better Auth's `runInBackgroundOrAwait` AWAITS the
    // Resend HTTP call inside the request, while `requestPasswordResetEmailOTP`
    // returns straight away for an unknown email. The response body is identical
    // either way (and app.ts flattens the failure codes), but the latency is not:
    // "slow" means registered, "fast" means not. Handing the promise off here is
    // what makes both answers cost the same.
    //
    // The catch is not optional. `runInBackground` passes the promise to this
    // handler with no catch of its own (see better-auth's create-context), so a
    // failed send would otherwise surface as an unhandled rejection and take the
    // process down. Log it and move on: the user already has their uniform 200.
    backgroundTasks: {
      handler: (promise: Promise<unknown>) => {
        promise.catch((error: unknown) => {
          logger.error({ err: error }, 'Better Auth background task failed');
        });
      },
    },
  },
  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID!,
      clientSecret: env.GOOGLE_CLIENT_SECRET!,
      // Do not auto-create users on Google sign-in. Unknown emails get
      // "signup disabled" and no DB row. Student app must pass
      // requestSignUp: true on intentional signup; admin-app must never.
      disableImplicitSignUp: true,
    },
  },
  plugins: [
    expo(),
    bearer(),
    // Enabled ONLY to power the forgot-password flow. Codes are stored hashed in
    // the existing `verification` table, so this adds no schema. The plugin also
    // mounts passwordless sign-in routes, which `app.ts` returns 404 for.
    emailOTP({
      otpLength: 6,
      expiresIn: env.OTP_EXPIRY_MINUTES * 60,
      allowedAttempts: env.OTP_MAX_ATTEMPTS,
      disableSignUp: true,
      storeOTP: 'hashed',
      // Development-only fixed code, behind two keys; returns undefined elsewhere
      // so Better Auth falls back to its real random generator. See DEV_FIXED_OTP.
      generateOTP: () => getFixedOtp(),
      // The `type !== 'forget-password'` guard inside is the real boundary around
      // the plugin's other routes — see createSendVerificationOTP above.
      sendVerificationOTP: createSendVerificationOTP(mailer),
    }),
  ],
});


