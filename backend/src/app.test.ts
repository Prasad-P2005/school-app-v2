import type { Server } from 'node:http';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import {
  UNIFORM_OTP_FAILURE_BODY,
  UNIFORM_OTP_FAILURE_STATUS,
  createApp,
  uniformizeOtpCheckFailure,
} from './app.js';

let server: Server;
let baseUrl: string;

beforeAll(async () => {
  const app = createApp();
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => resolve());
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Failed to bind a test port');
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

function post(path: string, body: unknown) {
  return fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('auth surface', () => {
  it('mounts the Better Auth handler', async () => {
    const res = await fetch(`${baseUrl}/api/auth/ok`);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
  });

  // A missing route also yields 404, but Better Auth answers with an EMPTY body.
  // Asserting our own JSON body proves the block middleware is what replied —
  // i.e. the plugin really is mounted and we really are shutting these two off.
  it('blocks passwordless email-OTP sign-in with our own 404', async () => {
    const res = await post('/api/auth/sign-in/email-otp', { email: 'a@b.com', otp: '123456' });
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ success: false, message: 'Not found', errors: [] });
  });

  it('blocks the sign-in OTP dispenser with our own 404', async () => {
    const res = await post('/api/auth/email-otp/send-verification-otp', {
      email: 'a@b.com',
      type: 'sign-in',
    });
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ success: false, message: 'Not found', errors: [] });
  });

  // Path-normalization regression tests. A naive exact-string Set lookup on
  // req.path misses trivial variants (trailing slash, casing, doubled slashes).
  // Better Auth's router happens to 404 these too today, but with an EMPTY body
  // — asserting the JSON body (not just the status) proves OUR middleware fired,
  // not that we got lucky with upstream's incidental strictness.
  describe('blocks trivial path variants of the disabled routes', () => {
    it('blocks a trailing slash on the sign-in route', async () => {
      const res = await post('/api/auth/sign-in/email-otp/', { email: 'a@b.com', otp: '123456' });
      expect(res.status).toBe(404);
      expect(await res.json()).toEqual({ success: false, message: 'Not found', errors: [] });
    });

    it('blocks a trailing slash on the OTP dispenser route', async () => {
      const res = await post('/api/auth/email-otp/send-verification-otp/', {
        email: 'a@b.com',
        type: 'sign-in',
      });
      expect(res.status).toBe(404);
      expect(await res.json()).toEqual({ success: false, message: 'Not found', errors: [] });
    });

    it('blocks a mixed-case sign-in path', async () => {
      const res = await post('/api/auth/Sign-In/email-otp', { email: 'a@b.com', otp: '123456' });
      expect(res.status).toBe(404);
      expect(await res.json()).toEqual({ success: false, message: 'Not found', errors: [] });
    });

    it('blocks a doubled-slash sign-in path', async () => {
      const res = await post('/api/auth//sign-in/email-otp', { email: 'a@b.com', otp: '123456' });
      expect(res.status).toBe(404);
      expect(await res.json()).toEqual({ success: false, message: 'Not found', errors: [] });
    });
  });

  // Each request below deliberately omits ONE required body field, so Better Auth
  // answers from its body validator and never touches the database. That keeps the
  // assertions meaningful on a machine with no Postgres: a 400 VALIDATION_ERROR can
  // only come from Better Auth's router having matched this exact route and run its
  // schema. Asserting merely "not the block body" (the previous form of these tests)
  // was satisfied by a 500 from a dead database, so the whole reset flow could be
  // broken with these green.
  describe('leaves the password-reset flow reachable', () => {
    const BLOCK_BODY = { success: false, message: 'Not found', errors: [] };

    it('does not block request-password-reset', async () => {
      const res = await post('/api/auth/email-otp/request-password-reset', {});
      expect(res.status).toBe(400);
      const body = (await res.json()) as { code?: string };
      expect(body.code).toBe('VALIDATION_ERROR');
      expect(body).not.toEqual(BLOCK_BODY);
    });

    it('does not block check-verification-otp', async () => {
      const res = await post('/api/auth/email-otp/check-verification-otp', {
        email: 'a@b.com',
        otp: '123456',
      });
      expect(res.status).toBe(400);
      const body = (await res.json()) as { code?: string };
      expect(body.code).toBe('VALIDATION_ERROR');
      expect(body).not.toEqual(BLOCK_BODY);
    });

    it('does not block reset-password', async () => {
      const res = await post('/api/auth/email-otp/reset-password', {
        email: 'a@b.com',
        otp: '123456',
      });
      expect(res.status).toBe(400);
      const body = (await res.json()) as { code?: string };
      expect(body.code).toBe('VALIDATION_ERROR');
      expect(body).not.toEqual(BLOCK_BODY);
    });

    it('does not rewrite a validation error on check-verification-otp', async () => {
      // The enumeration rewrite (below) must not swallow ordinary errors: a bad
      // request body still says VALIDATION_ERROR, not "Invalid OTP".
      const res = await post('/api/auth/email-otp/check-verification-otp', {
        email: 'a@b.com',
        otp: '123456',
      });
      const body = (await res.json()) as { code?: string };
      expect(body.code).toBe('VALIDATION_ERROR');
      expect(body).not.toEqual(UNIFORM_OTP_FAILURE_BODY);
    });

    it('does not block a path that merely starts with a disabled path', async () => {
      // Guards against an over-eager prefix match: this must reach Better Auth
      // (and get Better Auth's own empty-bodied 404), not our block response.
      // (Better Auth's 404 body is empty, so it can't be parsed as JSON — compare
      // the raw text instead of assuming it's valid JSON.)
      const res = await post('/api/auth/sign-in/email-otp-extra', { email: 'a@b.com' });
      expect(res.status).toBe(404);
      const text = await res.text();
      expect(text).not.toBe(JSON.stringify({ success: false, message: 'Not found', errors: [] }));
    });
  });
});

/**
 * Account enumeration on step 1 of the reset flow.
 *
 * `check-verification-otp` calls findUserByEmail and throws USER_NOT_FOUND before it
 * ever looks at the OTP, so a single unauthenticated POST with a junk code told an
 * attacker whether an email is registered (`403 TOO_MANY_ATTEMPTS` is a second such
 * tell — only a registered email can reach the attempt ceiling). The mobile app
 * collapsing the copy is not a control; curl sees the raw difference.
 *
 * These exercise the rewrite directly, so they hold with no database: the live
 * end-to-end proof needs registered/unregistered accounts to exist (see the report).
 */
describe('check-verification-otp enumeration guard', () => {
  async function read(response: Response) {
    return { status: response.status, body: await response.json() };
  }

  it('flattens USER_NOT_FOUND into the uniform invalid-OTP failure', async () => {
    const upstream = new Response(JSON.stringify({ message: 'User not found', code: 'USER_NOT_FOUND' }), {
      status: 400,
      headers: { 'content-type': 'application/json' },
    });
    expect(await read(await uniformizeOtpCheckFailure(upstream))).toEqual({
      status: UNIFORM_OTP_FAILURE_STATUS,
      body: UNIFORM_OTP_FAILURE_BODY,
    });
  });

  it('flattens TOO_MANY_ATTEMPTS, including its different 403 status', async () => {
    const upstream = new Response(JSON.stringify({ message: 'Too many attempts', code: 'TOO_MANY_ATTEMPTS' }), {
      status: 403,
      headers: { 'content-type': 'application/json' },
    });
    expect(await read(await uniformizeOtpCheckFailure(upstream))).toEqual({
      status: UNIFORM_OTP_FAILURE_STATUS,
      body: UNIFORM_OTP_FAILURE_BODY,
    });
  });

  it('matches the shape reset-password already returns for a bad code', () => {
    // Both steps of the flow must be byte-identical on the wire for a wrong code,
    // whatever the underlying reason.
    expect(UNIFORM_OTP_FAILURE_STATUS).toBe(400);
    expect(UNIFORM_OTP_FAILURE_BODY).toEqual({ message: 'Invalid OTP', code: 'INVALID_OTP' });
  });

  it('leaves a genuine INVALID_OTP untouched', async () => {
    const upstream = new Response(JSON.stringify({ message: 'Invalid OTP', code: 'INVALID_OTP' }), {
      status: 400,
      headers: { 'content-type': 'application/json' },
    });
    expect(await read(await uniformizeOtpCheckFailure(upstream))).toEqual({
      status: 400,
      body: { message: 'Invalid OTP', code: 'INVALID_OTP' },
    });
  });

  it('does not mask a server error as a bad OTP', async () => {
    // A dead database must still look like a dead database, not "wrong code".
    const upstream = new Response(JSON.stringify({ message: 'Internal server error' }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    });
    expect(await read(await uniformizeOtpCheckFailure(upstream))).toEqual({
      status: 500,
      body: { message: 'Internal server error' },
    });
  });

  it('flattens OTP_EXPIRED, which only a registered email can ever reach', async () => {
    // request-password-reset deletes the verification row for an unknown user, so
    // an unregistered email answers USER_NOT_FOUND and never gets far enough to
    // expire. Letting this code through therefore hands back the same one bit the
    // other two rewrites exist to withhold.
    const upstream = new Response(JSON.stringify({ message: 'Otp expired', code: 'OTP_EXPIRED' }), {
      status: 400,
      headers: { 'content-type': 'application/json' },
    });
    expect(await read(await uniformizeOtpCheckFailure(upstream))).toEqual({
      status: UNIFORM_OTP_FAILURE_STATUS,
      body: UNIFORM_OTP_FAILURE_BODY,
    });
  });

  it('never touches a success response', async () => {
    const upstream = new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
    const result = await uniformizeOtpCheckFailure(upstream);
    // Same object, body stream not even consumed.
    expect(result).toBe(upstream);
    expect(await read(result)).toEqual({ status: 200, body: { success: true } });
  });

  it('survives a non-JSON error body', async () => {
    const upstream = new Response('gateway timeout', { status: 504 });
    const result = await uniformizeOtpCheckFailure(upstream);
    expect(result.status).toBe(504);
    expect(await result.text()).toBe('gateway timeout');
  });
});
