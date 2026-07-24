# Forgot Password + Intro Carousel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a 3-step email-OTP password reset flow and a 3-slide intro carousel to the school app.

**Architecture:** The reset flow uses Better Auth's `emailOTP` plugin server-side (no new tables — codes live in the existing `verification` table) and three new screens in the Expo `(auth)` group. The carousel is a single root-level route so it works both before login and as a replay from Profile.

**Tech Stack:** Express 5 + Better Auth 1.6.23 + Drizzle + vitest (backend); Expo SDK 54 + Expo Router 6 + Reanimated 4 (app).

**Spec:** `docs/superpowers/specs/2026-07-22-forgot-password-and-intro-design.md`

## Global Constraints

- **No git commands.** The user has explicitly instructed that no git operations be run. Do not `git add`, `git commit`, `git checkout`, or `git stash` at any point. Tasks end with a verification command instead of a commit.
- **No new dependencies.** Everything needed is already installed in both `backend/` and `expo-app/`.
- **No database migration.** The `emailOTP` plugin reuses the existing `verification` table.
- **Backend paths** are relative to `backend/`; **app paths** are relative to `expo-app/`.
- **Backend imports use the `.js` extension** on relative paths (ESM + `"type": "module"`), e.g. `import { env } from '../config/env.js'`.
- **App imports use the `@/` alias**, e.g. `import { Button } from '@/components/ui/button'`.
- **Android rules from `expo-app/AGENTS.md` are binding:** any rounded `View` that shows a background needs `overflow: 'hidden'`; never use Reanimated `entering=` for intro animations — use `<Appear>`; exactly one scroller per screen.
- **Error copy is fixed** — use these strings verbatim:
  - Step 1 reassurance, shown as static helper text before sending: `If that email is registered, we'll send a code. The code expires in 10 minutes.` (The flow navigates forward on success, so there is no post-send message to display.)
  - Step 2 any code failure: `That code is incorrect or has expired.`
  - Step 2 attempts exhausted: `Too many attempts. Request a new code.`
  - Network failure: `Unable to reach the auth server. Check your network and API URL.`
- **Password rule:** minimum 8 characters, must match the confirm field. Validated client-side before any request.
- **Expo Router typed routes are ON** (`app.json` → `experiments.typedRoutes: true`). The route union is generated from the screens that exist on disk, so a task that pushes to a route a *later* task creates will show a `TS2322` error on that push until the later task lands. Where that happens the task text names the exact expected error. Never suppress it with a cast, an `any`, or a stub screen.

---

### Task 1: Password-reset email in the mailer

**Files:**
- Modify: `backend/src/services/mailer.ts`
- Test: `backend/src/services/mailer.test.ts` (create)

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: `Mailer.sendPasswordResetOtp(to: string, code: string): Promise<void>`, and a now-exported `class ConsoleMailer`. Task 2 calls `getMailer().sendPasswordResetOtp(...)`.

- [ ] **Step 1: Write the failing test**

Create `backend/src/services/mailer.test.ts`:

```ts
import { describe, expect, it, vi } from 'vitest';

import { ConsoleMailer } from './mailer.js';

describe('ConsoleMailer', () => {
  it('logs a password reset code under a distinct prefix', async () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    await new ConsoleMailer().sendPasswordResetOtp('student@example.com', '123456');
    expect(spy).toHaveBeenCalledWith('[RESET OTP] (dev) code for student@example.com: 123456');
    spy.mockRestore();
  });

  it('keeps the parent verification code on its own prefix', async () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    await new ConsoleMailer().sendOtp('parent@example.com', '654321');
    expect(spy).toHaveBeenCalledWith('[OTP] (dev) code for parent@example.com: 654321');
    spy.mockRestore();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run from `backend/`: `npm test -- src/services/mailer.test.ts`

Expected: FAIL — `ConsoleMailer` is not exported (`does not provide an export named 'ConsoleMailer'`).

- [ ] **Step 3: Add the method to the interface and both implementations**

In `backend/src/services/mailer.ts`, replace the `Mailer` interface and both classes with:

```ts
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
```

Leave the existing `getMailer()` function and the `Resend`/`env` imports at the top of the file exactly as they are.

- [ ] **Step 4: Run the test to verify it passes**

Run from `backend/`: `npm test -- src/services/mailer.test.ts`

Expected: PASS, 2 tests.

- [ ] **Step 5: Verify nothing else broke**

Run from `backend/`: `npm run typecheck && npm test`

Expected: no TypeScript errors; all test files pass.

---

### Task 2: Enable the emailOTP plugin and close the passwordless sign-in door

**Files:**
- Modify: `backend/src/auth/auth.ts`
- Modify: `backend/src/app.ts:68-70`
- Modify: `backend/vitest.config.ts`
- Test: `backend/src/app.test.ts` (create)

**Interfaces:**
- Consumes: `getMailer().sendPasswordResetOtp(to, code)` from Task 1.
- Produces: three live HTTP endpoints the app tasks call —
  `POST /api/auth/email-otp/request-password-reset` `{ email }`,
  `POST /api/auth/email-otp/check-verification-otp` `{ email, type: 'forget-password', otp }`,
  `POST /api/auth/email-otp/reset-password` `{ email, otp, password }`.

**Background:** vitest runs with `NODE_ENV=test`, and `src/config/env.ts` rejects the development fallbacks outside `development` — importing anything that reaches `env` throws unless `BETTER_AUTH_SECRET` and `CORS_ORIGIN` are supplied. Step 1 fixes that once, for all future backend tests.

**Deliberate deviation from the spec's test list.** The spec listed four automated backend tests. Two of them — "request-password-reset returns 200 for an unregistered email and sends no mail" and "`sendVerificationOTP` routes to `sendPasswordResetOtp`" — both call `internalAdapter.findUserByEmail`, which needs a live Postgres. Making them automated would mean either a test database fixture (out of scope) or a mocked Drizzle adapter (tests the mock, not the wiring). They are therefore covered by the scripted manual check in Step 8, which exercises the real path. The two 404 tests remain automated. Do not silently drop Step 8 — it is the only coverage those two behaviours get.

- [ ] **Step 1: Give vitest an env that satisfies the config schema**

Replace `backend/vitest.config.ts` with:

```ts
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
    },
  },
});
```

- [ ] **Step 2: Write the failing test**

Create `backend/src/app.test.ts`:

```ts
import type { Server } from 'node:http';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createApp } from './app.js';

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
});
```

- [ ] **Step 3: Run the test to verify it fails**

Run from `backend/`: `npm test -- src/app.test.ts`

Expected: the first test PASSES (the handler is already mounted); the two block tests FAIL on the body assertion — Better Auth returns 404 with an empty body, so `res.json()` rejects or does not equal our object.

- [ ] **Step 4: Add the emailOTP plugin**

In `backend/src/auth/auth.ts`, change the plugins import and add the mailer import at the top:

```ts
import { bearer, emailOTP } from 'better-auth/plugins';
```

```ts
import { getMailer } from '../services/mailer.js';
```

Then above `export const auth = betterAuth({`, add:

```ts
const mailer = getMailer();
```

And replace the `plugins` line at the end of the `betterAuth({...})` call with:

```ts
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
      async sendVerificationOTP({ email, otp, type }) {
        if (type !== 'forget-password') return;
        await mailer.sendPasswordResetOtp(email, otp);
      },
    }),
  ],
```

- [ ] **Step 5: Block the passwordless sign-in endpoints**

In `backend/src/app.ts`, insert this immediately after the `app.use('/api/auth', authRateLimitMiddleware);` line and immediately before `app.all('/api/auth/*splat', toNodeHandler(auth));`:

```ts
  // The emailOTP plugin is enabled only for password reset, but it also mounts
  // passwordless sign-in routes. Those would let anyone with inbox access sign in
  // without a password, widening the auth surface beyond what was asked for, so
  // they are closed here rather than left exposed and unused.
  app.use((req, res, next) => {
    if (DISABLED_AUTH_PATHS.has(req.path)) {
      res.status(404).json({ success: false, message: 'Not found', errors: [] });
      return;
    }
    next();
  });
```

And add this constant at module scope, directly below the `parseCorsOrigins` function:

```ts
/** emailOTP plugin routes that exist only because the plugin is on. See createApp. */
const DISABLED_AUTH_PATHS = new Set([
  '/api/auth/sign-in/email-otp',
  '/api/auth/email-otp/send-verification-otp',
]);
```

- [ ] **Step 6: Run the test to verify it passes**

Run from `backend/`: `npm test -- src/app.test.ts`

Expected: PASS, 3 tests.

- [ ] **Step 7: Verify the whole backend**

Run from `backend/`: `npm run typecheck && npm test`

Expected: no TypeScript errors; all tests pass.

- [ ] **Step 8: Confirm the reset endpoint answers end-to-end**

This needs the local Postgres (port 5433) running. Start the server with `npm run dev`, then in another shell:

```bash
curl -s -X POST http://localhost:4000/api/auth/email-otp/request-password-reset \
  -H 'content-type: application/json' \
  -d '{"email":"definitely-not-registered@example.com"}'
```

Expected: `{"success":true}` — and **no** `[RESET OTP]` line in the server log, because the address is not registered. Then repeat with a real registered account's email and confirm a `[RESET OTP] (dev) code for ...` line does appear. Stop the server when done.

---

### Task 3: Reset step 1 — request a code

**Files:**
- Modify: `expo-app/lib/auth.ts`
- Create: `expo-app/app/(auth)/forgot-password.tsx`
- Modify: `expo-app/app/(auth)/_layout.tsx`
- Modify: `expo-app/app/(auth)/login.tsx`

**Interfaces:**
- Consumes: `POST /api/auth/email-otp/request-password-reset` from Task 2.
- Produces: `authClient.emailOtp.*` client methods for Tasks 4 and 5; route `/(auth)/forgot-password`; navigates to `/(auth)/verify-reset-code` with param `email: string`.

- [ ] **Step 1: Add the client plugin**

In `expo-app/lib/auth.ts`, add the import:

```ts
import { emailOTPClient } from 'better-auth/client/plugins';
```

and add `emailOTPClient()` to the `plugins` array of `createAuthClient`, after the `expoClient({...})` entry:

```ts
  plugins: [
    expoClient({
      scheme: 'studentapp',
      storagePrefix: 'studentapp',
      storage: authStorage,
    }),
    emailOTPClient(),
  ],
```

- [ ] **Step 2: Create the screen**

Create `expo-app/app/(auth)/forgot-password.tsx`:

```tsx
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { authClient } from '@/lib/auth';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSend() {
    const trimmed = email.trim();
    if (!trimmed) {
      setError('Email is required.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const { error: apiError } = await authClient.emailOtp.requestPasswordReset({ email: trimmed });
      // The endpoint answers success for unknown addresses on purpose, so the only
      // failure worth surfacing here is the rate limiter. Anything else moves on.
      if (apiError?.status === 429) {
        setError('Too many attempts. Please try again later.');
        return;
      }
      router.push({ pathname: '/(auth)/verify-reset-code', params: { email: trimmed } });
    } catch {
      setError('Unable to reach the auth server. Check your network and API URL.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <ThemedText type="display">Forgot password</ThemedText>
      <ThemedText style={styles.subtitle}>
        Enter the email on your account and we&apos;ll send a 6-digit code.
      </ThemedText>

      <View style={styles.form}>
        <Input
          label="Email"
          placeholder="you@example.com"
          keyboardType="email-address"
          textContentType="emailAddress"
          autoComplete="email"
          returnKeyType="done"
          value={email}
          onChangeText={(v) => {
            setEmail(v);
            if (error) setError(null);
          }}
          onSubmitEditing={handleSend}
          error={error}
        />
        <Button title="Send code" size="lg" loading={loading} onPress={handleSend} />
      </View>

      <ThemedText type="small" style={styles.note}>
        If that email is registered, we&apos;ll send a code. The code expires in 10 minutes.
      </ThemedText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  subtitle: { opacity: 0.7, marginBottom: Spacing.lg },
  form: { gap: Spacing.md },
  note: { opacity: 0.6, marginTop: Spacing.xl, textAlign: 'center' },
});
```

- [ ] **Step 3: Register the route**

In `expo-app/app/(auth)/_layout.tsx`, add below the existing `signup` screen:

```tsx
      <Stack.Screen
        name="forgot-password"
        options={{ title: '', headerTransparent: true, headerBackTitle: 'Back' }}
      />
```

- [ ] **Step 4: Link to it from login**

In `expo-app/app/(auth)/login.tsx`, add this immediately after the password `<Input ... />` block and before the `<Button title="Sign in" ... />`:

```tsx
          <Link href="/(auth)/forgot-password" push style={styles.forgotLink}>
            <ThemedText type="link">Forgot password?</ThemedText>
          </Link>
```

and add to that file's `StyleSheet.create({...})`:

```ts
  forgotLink: {
    alignSelf: 'flex-end',
  },
```

`Link` and `ThemedText` are already imported in that file — do not re-import them.

- [ ] **Step 5: Verify**

Run from `expo-app/`: `npx tsc --noEmit && npm run lint`

Expected: **one** type error, and no lint errors.

`app.json` sets `experiments.typedRoutes: true`, so Expo generates a union of the routes that currently exist. The push target `/(auth)/verify-reset-code` is not created until Task 4, so this task ends with exactly:

```
app/(auth)/forgot-password.tsx(33,21): error TS2322: Type '"/(auth)/verify-reset-code"' is not assignable to type ...
```

That is expected and self-resolving — Task 4 creates the route and regenerates the union. Do not work around it by weakening the type or by creating a stub screen. Any error naming a *different* file or a different cause is a real failure.

---

### Task 4: Reset step 2 — verify the code

**Files:**
- Create: `expo-app/app/(auth)/verify-reset-code.tsx`
- Modify: `expo-app/app/(auth)/_layout.tsx`

**Interfaces:**
- Consumes: route param `email: string` from Task 3; `POST /api/auth/email-otp/check-verification-otp` from Task 2.
- Produces: route `/(auth)/verify-reset-code`; navigates to `/(auth)/new-password` with params `email: string, code: string`.

- [ ] **Step 1: Create the screen**

Create `expo-app/app/(auth)/verify-reset-code.tsx`:

```tsx
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { authClient } from '@/lib/auth';

const RESEND_COOLDOWN_SECONDS = 60;

export default function VerifyResetCodeScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function handleVerify() {
    if (!/^\d{6}$/.test(code)) {
      setError('Enter the 6-digit code.');
      return;
    }
    setError(null);
    setVerifying(true);
    try {
      const { error: apiError } = await authClient.emailOtp.checkVerificationOtp({
        email,
        type: 'forget-password',
        otp: code,
      });
      if (apiError) {
        // Every failure collapses to one message on purpose: this endpoint
        // distinguishes "no such account" from "wrong code", which would undo the
        // enumeration protection the previous step provides.
        setError(
          apiError.code === 'TOO_MANY_ATTEMPTS'
            ? 'Too many attempts. Request a new code.'
            : 'That code is incorrect or has expired.',
        );
        return;
      }
      router.push({ pathname: '/(auth)/new-password', params: { email, code } });
    } catch {
      setError('Unable to reach the auth server. Check your network and API URL.');
    } finally {
      setVerifying(false);
    }
  }

  async function handleResend() {
    setError(null);
    setResending(true);
    try {
      const { error: apiError } = await authClient.emailOtp.requestPasswordReset({ email });
      if (apiError?.status === 429) {
        setError('Too many attempts. Please try again later.');
        return;
      }
      setCode('');
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch {
      setError('Unable to reach the auth server. Check your network and API URL.');
    } finally {
      setResending(false);
    }
  }

  return (
    <Screen>
      <ThemedText type="display">Enter code</ThemedText>
      <ThemedText style={styles.subtitle}>
        We sent a 6-digit code to {email}. It expires in 10 minutes.
      </ThemedText>

      <View style={styles.form}>
        <Input
          label="Verification code"
          placeholder="123456"
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          maxLength={6}
          value={code}
          onChangeText={(v) => {
            setCode(v.replace(/\D/g, ''));
            if (error) setError(null);
          }}
          error={error}
        />
        <Button title="Continue" size="lg" loading={verifying} onPress={handleVerify} />
        <Button
          title={cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
          variant="ghost"
          loading={resending}
          disabled={cooldown > 0}
          onPress={handleResend}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  subtitle: { opacity: 0.7, marginBottom: Spacing.lg },
  form: { gap: Spacing.md },
});
```

- [ ] **Step 2: Register the route**

In `expo-app/app/(auth)/_layout.tsx`, add below the `forgot-password` screen:

```tsx
      <Stack.Screen
        name="verify-reset-code"
        options={{ title: '', headerTransparent: true, headerBackTitle: 'Back' }}
      />
```

- [ ] **Step 3: Verify**

Run from `expo-app/`: `npx tsc --noEmit && npm run lint`

Expected: no type errors, no new lint errors.

---

### Task 5: Reset step 3 — set the new password

**Files:**
- Create: `expo-app/app/(auth)/new-password.tsx`
- Modify: `expo-app/app/(auth)/_layout.tsx`
- Modify: `expo-app/app/(auth)/login.tsx`

**Interfaces:**
- Consumes: route params `email: string, code: string` from Task 4; `POST /api/auth/email-otp/reset-password` from Task 2.
- Produces: route `/(auth)/new-password`; on success navigates to `/(auth)/login` with param `reset=1`, which `login.tsx` renders as a success banner.

- [ ] **Step 1: Create the screen**

Create `expo-app/app/(auth)/new-password.tsx`:

```tsx
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, type TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { FontSizes, Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { authClient } from '@/lib/auth';

type FieldErrors = { password?: string; confirm?: string };

export default function NewPasswordScreen() {
  const { email, code } = useLocalSearchParams<{ email: string; code: string }>();
  const danger = useThemeColor({}, 'danger');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const confirmRef = useRef<TextInput>(null);

  function validate(): boolean {
    const next: FieldErrors = {};
    if (!password) next.password = 'Password is required.';
    else if (password.length < 8) next.password = 'Password must be at least 8 characters.';
    if (password !== confirm) next.confirm = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleReset() {
    setFormError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      const { error: apiError } = await authClient.emailOtp.resetPassword({
        email,
        otp: code,
        password,
      });
      if (apiError) {
        setFormError(
          apiError.message ?? 'Could not reset your password. Request a new code and try again.',
        );
        return;
      }
      router.replace('/(auth)/login?reset=1');
    } catch {
      setFormError('Unable to reach the auth server. Check your network and API URL.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <ThemedText type="display">New password</ThemedText>
      <ThemedText style={styles.subtitle}>Choose a password you haven&apos;t used before.</ThemedText>

      <View style={styles.form}>
        {formError ? (
          <View
            style={[styles.errorBanner, { backgroundColor: danger + '18', borderColor: danger + '40' }]}>
            <Icon name="x-circle" size={18} color={danger} />
            <ThemedText style={[styles.errorBannerText, { color: danger }]}>{formError}</ThemedText>
          </View>
        ) : null}
        <Input
          label="New password"
          placeholder="At least 8 characters"
          toggleSecure
          textContentType="newPassword"
          autoComplete="new-password"
          returnKeyType="next"
          value={password}
          onChangeText={(v) => {
            setPassword(v);
            if (errors.password) setErrors((e) => ({ ...e, password: undefined }));
            if (formError) setFormError(null);
          }}
          onSubmitEditing={() => confirmRef.current?.focus()}
          error={errors.password}
        />
        <Input
          ref={confirmRef}
          label="Confirm password"
          placeholder="Re-enter your password"
          toggleSecure
          textContentType="newPassword"
          autoComplete="new-password"
          returnKeyType="done"
          value={confirm}
          onChangeText={(v) => {
            setConfirm(v);
            if (errors.confirm) setErrors((e) => ({ ...e, confirm: undefined }));
            if (formError) setFormError(null);
          }}
          onSubmitEditing={handleReset}
          error={errors.confirm}
        />
        <Button title="Update password" size="lg" loading={loading} onPress={handleReset} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  subtitle: { opacity: 0.7, marginBottom: Spacing.lg },
  form: { gap: Spacing.md },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  errorBannerText: {
    flex: 1,
    fontSize: FontSizes.small,
  },
});
```

- [ ] **Step 2: Register the route**

In `expo-app/app/(auth)/_layout.tsx`, add below the `verify-reset-code` screen:

```tsx
      <Stack.Screen
        name="new-password"
        options={{ title: '', headerTransparent: true, headerBackTitle: 'Back' }}
      />
```

- [ ] **Step 3: Show the success banner on login**

In `expo-app/app/(auth)/login.tsx`:

Change the `expo-router` import to also pull in the params hook:

```tsx
import { Link, useLocalSearchParams } from 'expo-router';
```

Inside `LoginScreen`, below the existing `const danger = useThemeColor({}, 'danger');` line, add:

```tsx
  const success = useThemeColor({}, 'success');
  const { reset } = useLocalSearchParams<{ reset?: string }>();
```

Then, inside the `<View style={styles.form}>` block, immediately **above** the existing `{formError ? (` expression, add:

```tsx
          {reset === '1' && !formError ? (
            <View
              style={[
                styles.errorBanner,
                { backgroundColor: success + '18', borderColor: success + '40' },
              ]}>
              <Icon name="check-circle" size={18} color={success} />
              <ThemedText style={[styles.errorBannerText, { color: success }]}>
                Password updated — sign in with your new password.
              </ThemedText>
            </View>
          ) : null}
```

This reuses the existing `errorBanner` / `errorBannerText` styles with success colours; no new styles are needed.

- [ ] **Step 4: Verify**

Run from `expo-app/`: `npx tsc --noEmit && npm run lint`

Expected: no type errors, no new lint errors.

- [ ] **Step 5: Exercise the whole flow on a device**

Start the backend (`npm run dev` in `backend/`) and the app (`npm start` in `expo-app/`). With a registered account:

1. Login → "Forgot password?" → enter that account's email → "Send code".
2. Read the code from the backend log line `[RESET OTP] (dev) code for ...`.
3. Enter it → "Continue" → set a new password of at least 8 characters → "Update password".
4. Expect to land on login with a green "Password updated" banner, and to sign in with the new password.

Also confirm: a wrong code shows `That code is incorrect or has expired.`; the resend button counts down from 60s before enabling; the Android back button steps back one screen at a time.

---

### Task 6: Intro carousel

**Files:**
- Create: `expo-app/app/intro.tsx`
- Modify: `expo-app/app/_layout.tsx`

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: route `/intro`, accepting optional param `replay?: '1'`. Task 7 pushes `/intro?replay=1`.

- [ ] **Step 1: Create the carousel screen**

Create `expo-app/app/intro.tsx`:

```tsx
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Appear } from '@/components/ui/appear';
import { Button } from '@/components/ui/button';
import { Icon, type IconName } from '@/components/ui/icon';
import { Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

const SLIDES: { icon: IconName; title: string; body: string }[] = [
  {
    icon: 'book',
    title: 'Learn your syllabus',
    body: 'Every chapter and topic for your standard, in one place.',
  },
  {
    icon: 'flask',
    title: 'Practice and test yourself',
    body: 'Practice sets and tests for each chapter, with instant answers.',
  },
  {
    icon: 'sparkles',
    title: 'Track your progress',
    body: 'See how much you have covered and what is left to go.',
  },
];

export default function IntroScreen() {
  const { replay } = useLocalSearchParams<{ replay?: string }>();
  const isReplay = replay === '1';
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const tint = useThemeColor({}, 'tint');

  const scrollRef = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null);
  const scrollX = useSharedValue(0);
  const [index, setIndex] = useState(0);

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollX.value = event.contentOffset.x;
  });

  function handleMomentumEnd(event: NativeSyntheticEvent<NativeScrollEvent>) {
    setIndex(Math.round(event.nativeEvent.contentOffset.x / width));
  }

  function finish() {
    if (isReplay) {
      router.back();
      return;
    }
    router.replace('/(auth)/login');
  }

  const isLast = index === SLIDES.length - 1;

  /** "Next" advances a page; only the last slide's button leaves the carousel. */
  function handlePrimary() {
    if (!isLast) {
      scrollRef.current?.scrollTo({ x: (index + 1) * width, animated: true });
      return;
    }
    finish();
  }

  return (
    <ThemedView style={styles.flex}>
      <View style={[styles.topBar, { paddingTop: insets.top + Spacing.md }]}>
        {isReplay ? null : (
          <Pressable onPress={finish} hitSlop={12} accessibilityRole="button">
            <ThemedText type="link">Skip</ThemedText>
          </Pressable>
        )}
      </View>

      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        onMomentumScrollEnd={handleMomentumEnd}
        scrollEventThrottle={16}
        style={styles.flex}>
        {SLIDES.map((slide, i) => (
          <View key={slide.title} style={[styles.slide, { width }]}>
            <Appear delay={i === 0 ? 80 : 0}>
              <View style={styles.slideInner}>
                <View style={[styles.iconCircle, { backgroundColor: tint + '14' }]}>
                  <Icon name={slide.icon} size={56} color={tint} strokeWidth={1.6} />
                </View>
                <ThemedText type="display" style={styles.title}>
                  {slide.title}
                </ThemedText>
                <ThemedText style={styles.body}>{slide.body}</ThemedText>
              </View>
            </Appear>
          </View>
        ))}
      </Animated.ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.xl }]}>
        <View style={styles.dots}>
          {SLIDES.map((slide, i) => (
            <Dot key={slide.title} index={i} scrollX={scrollX} width={width} color={tint} />
          ))}
        </View>
        <Button
          title={isLast ? (isReplay ? 'Done' : 'Get started') : 'Next'}
          size="lg"
          onPress={handlePrimary}
        />
      </View>
    </ThemedView>
  );
}

/** Page indicator that widens as its slide comes into view. */
function Dot({
  index,
  scrollX,
  width,
  color,
}: {
  index: number;
  scrollX: SharedValue<number>;
  width: number;
  color: string;
}) {
  const animatedStyle = useAnimatedStyle(() => {
    const range = [(index - 1) * width, index * width, (index + 1) * width];
    return {
      width: interpolate(scrollX.value, range, [8, 24, 8], Extrapolation.CLAMP),
      opacity: interpolate(scrollX.value, range, [0.25, 1, 0.25], Extrapolation.CLAMP),
    };
  });

  // `overflow: 'hidden'` is required for Android to actually clip the radius.
  return (
    <Animated.View
      style={[{ height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: color }, animatedStyle]}
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: Spacing.xl,
    minHeight: 44,
  },
  slide: { flex: 1, justifyContent: 'center', paddingHorizontal: Spacing.xl },
  slideInner: { alignItems: 'center', gap: Spacing.md },
  iconCircle: {
    width: 132,
    height: 132,
    borderRadius: 66,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  title: { textAlign: 'center' },
  body: { textAlign: 'center', opacity: 0.7 },
  footer: { paddingHorizontal: Spacing.xl, gap: Spacing.xl },
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: Spacing.sm },
});
```

The primary button advances one page while slides remain, and only exits from the last slide. `index` is updated by `onMomentumScrollEnd`, so it stays correct whether the user swipes or taps.

- [ ] **Step 2: Route signed-out users through the carousel**

In `expo-app/app/_layout.tsx`, replace the auth-gate `useEffect` body with:

```tsx
  useEffect(() => {
    if (isPending) return;
    const inAuthGroup = segments[0] === '(auth)';
    const onIntro = segments[0] === 'intro';
    if (!session && !inAuthGroup && !onIntro) {
      router.replace('/intro');
    } else if (session && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [session, isPending, segments, router]);
```

The `intro` route sits outside the `(auth)` group deliberately: the `session && inAuthGroup` branch would otherwise eject a signed-in user replaying the carousel from Profile.

- [ ] **Step 3: Register the route**

In the same file, add to the `<Stack>` immediately after the `<Stack.Screen name="(onboarding)" ... />` line:

```tsx
        <Stack.Screen name="intro" options={{ headerShown: false }} />
```

- [ ] **Step 4: Verify**

Run from `expo-app/`: `npx tsc --noEmit && npm run lint`

Expected: no type errors, no new lint errors.

- [ ] **Step 5: Check it on an Android device**

With the app running and signed out: after the splash, the carousel appears. Swipe through all three slides — the active dot should widen smoothly as you drag, not snap. Confirm the icon circles are round (not square-cornered), "Skip" exits to login, and pressing Android back on the login screen exits the app rather than returning to the carousel.

---

### Task 7: Replay the intro from Profile

**Files:**
- Modify: `expo-app/app/(tabs)/profile.tsx`

**Interfaces:**
- Consumes: route `/intro` with param `replay=1` from Task 6.
- Produces: nothing consumed by later tasks.

- [ ] **Step 1: Add the button**

In `expo-app/app/(tabs)/profile.tsx`, inside the `<View style={styles.editButtons}>` block, add below the existing "Edit parent details" button:

```tsx
        <Button
          title="View intro"
          variant="secondary"
          icon="sparkles"
          onPress={() => router.push('/intro?replay=1')}
        />
```

`Button` and `router` are already imported in that file — do not re-import them.

- [ ] **Step 2: Verify**

Run from `expo-app/`: `npx tsc --noEmit && npm run lint`

Expected: no type errors, no new lint errors.

- [ ] **Step 3: Check the replay path on a device**

Signed in, go to Profile → "View intro". The carousel opens with **no** "Skip" button. Swipe to the last slide; the button reads **"Done"** and returns you to Profile. Confirm you are not signed out or bounced to `(tabs)` index.

---

## Final verification

- [ ] From `backend/`: `npm run typecheck && npm test` — all pass.
- [ ] From `expo-app/`: `npx tsc --noEmit && npm run lint` — clean.
- [ ] Full manual pass on an Android device: reset flow end-to-end (Task 5 Step 5), carousel signed out (Task 6 Step 5), carousel replay (Task 7 Step 3).
