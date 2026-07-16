import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { expo } from '@better-auth/expo';
import { betterAuth } from 'better-auth';
import { bearer } from 'better-auth/plugins';

import { env } from '../config/env.js';
import { db } from '../db/index.js';
import { account, session, user, verification } from '../db/schema/index.js';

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
          'studentapp://',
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
  emailAndPassword: { enabled: true },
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
  },
  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID!,
      clientSecret: env.GOOGLE_CLIENT_SECRET!,
    },
  },
  plugins: [expo(), bearer()],
});

/**
 * Returns true if the given email is configured as an admin via ADMIN_EMAILS.
 * Used by the global auth middleware to assign the ADMIN role to a session.
 */
export function isAdminEmail(email: string): boolean {
  const adminEmails = env.ADMIN_EMAILS
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  return adminEmails.includes(email.toLowerCase());
}
