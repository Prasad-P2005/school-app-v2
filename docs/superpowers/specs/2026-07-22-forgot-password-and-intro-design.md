# Forgot Password + Intro Carousel — Design

**Date:** 2026-07-22
**Status:** Approved, ready for implementation planning

Two independent pre-auth features:

1. **Forgot password** — a 3-step, email-OTP password reset in the `(auth)` group.
2. **Intro carousel** — a 3-slide welcome screen shown before login whenever there
   is no session, replayable from Profile.

They share no code and can be built in either order.

---

## Feature 1 — Forgot password

### Mechanism

Better Auth's `emailOTP` plugin (already installed: `better-auth@1.6.23`). The user
types their email, receives a 6-digit code, and sets a new password without leaving
the app. No deep links.

Endpoints used:

| Endpoint | Purpose |
| --- | --- |
| `POST /api/auth/email-otp/request-password-reset` | Send the code |
| `POST /api/auth/email-otp/check-verification-otp` | Validate the code (does **not** consume it) |
| `POST /api/auth/email-otp/reset-password` | Consume the code, set the new password |

These behaviours were verified against the installed plugin source
(`backend/node_modules/better-auth/dist/plugins/email-otp/routes.mjs`), not only the
docs:

- `request-password-reset` returns `{ success: true }` for unknown emails and sends
  nothing — no account-enumeration leak.
- `check-verification-otp` deletes nothing on success; it only increments the attempt
  counter on failure. A separate check step is therefore safe: the same code still
  works for `reset-password` afterwards.
- `reset-password` creates a `credential` account if the user has none, so a
  Google-only account gains a password. This is accepted behaviour.

### Backend changes (`backend/`)

**`src/auth/auth.ts`** — import `getMailer` from `../services/mailer.js` and add the
plugin to the `plugins` array:

```ts
emailOTP({
  otpLength: 6,
  expiresIn: env.OTP_EXPIRY_MINUTES * 60,
  allowedAttempts: env.OTP_MAX_ATTEMPTS,
  disableSignUp: true,
  storeOTP: 'hashed',
  async sendVerificationOTP({ email, otp, type }) {
    if (type === 'forget-password') await mailer.sendPasswordResetOtp(email, otp);
  },
})
```

Reuses the existing `OTP_EXPIRY_MINUTES` and `OTP_MAX_ATTEMPTS` env vars. No new env
vars. **No database migration** — the plugin stores codes in the existing
`verification` table.

`OTP_RESEND_COOLDOWN_SECONDS` is *not* used here: it is a server-side value read by
the parent-verification service, and the plugin enforces no resend cooldown of its
own. The reset flow's 60-second resend cooldown is a client-side constant in
`verify-reset-code.tsx`. Abuse beyond that is caught by `authRateLimitMiddleware`.

**`src/services/mailer.ts`** — add `sendPasswordResetOtp(to, code): Promise<void>` to
the `Mailer` interface, implemented on `ResendMailer` (subject: "Reset your password")
and `ConsoleMailer` (logs `[RESET OTP] (dev) code for <email>: <code>`). The existing
`sendOtp` used by parent verification is unchanged.

**`src/app.ts`** — reject the passwordless sign-in endpoints the plugin also mounts,
before `toNodeHandler(auth)`:

- `POST /api/auth/sign-in/email-otp`
- `POST /api/auth/email-otp/send-verification-otp`

Both respond 404. Password reset is unaffected; email-only login is not exposed.
`/api/auth/*` already sits behind `authRateLimitMiddleware`, which covers the reset
endpoints without further work.

### App changes (`expo-app/`)

**`lib/auth.ts`** — add `emailOTPClient()` from `better-auth/client/plugins` to the
`authClient` plugins array.

**Three new screens** in `app/(auth)/`, registered in `(auth)/_layout.tsx` using the
same transparent-header + "Back" options as `signup`:

| File | Contents | Call |
| --- | --- | --- |
| `forgot-password.tsx` | Email input, "Send code" | `authClient.emailOtp.requestPasswordReset({ email })` |
| `verify-reset-code.tsx` | 6-digit input, resend with 60s cooldown | `authClient.emailOtp.checkVerificationOtp({ email, type: 'forget-password', otp })` |
| `new-password.tsx` | Password + confirm, `toggleSecure` | `authClient.emailOtp.resetPassword({ email, otp, password })` |

The email is passed forward as a route param; `new-password` also receives the code.
Screens are composed from existing primitives — `Screen`, `Input`, `Button`,
`ThemedText`, `Appear`. No new UI components.

On success `new-password` calls `router.replace('/(auth)/login?reset=1')`, and
`login.tsx` renders a success banner ("Password updated — sign in") when that param is
present.

**`app/(auth)/login.tsx`** — a right-aligned "Forgot password?" `Link` under the
password field, pushing `/(auth)/forgot-password`.

### Error handling

| Situation | User sees |
| --- | --- |
| Step 1, any outcome | "If that email is registered, we've sent a code." |
| Step 2, wrong / expired / unknown-account | "That code is incorrect or has expired." |
| Step 2, too many attempts | "Too many attempts. Request a new code." |
| Step 2, resend during cooldown | Button disabled with a countdown; no request fired |
| Step 3, password < 8 chars or mismatch | Inline field error, no request fired |
| Step 3, server rejects the password | Error banner with the server message |
| Network failure, any step | "Unable to reach the auth server. Check your network and API URL." — same copy as `login.tsx` |

Step 2 collapsing every failure into one message is deliberate:
`check-verification-otp` returns a distinct `USER_NOT_FOUND` for unregistered emails,
which would otherwise undo the enumeration protection step 1 provides.

---

## Feature 2 — Intro carousel

### Route placement

The screen lives at **`app/intro.tsx`** — root level, deliberately *not* inside
`(auth)`. The root gate redirects any signed-in user out of the `(auth)` group, so a
replayable screen cannot live there.

**`app/_layout.tsx`** — extend the auth gate:

```ts
const onIntro = segments[0] === 'intro';
if (!session && !inAuthGroup && !onIntro) {
  router.replace('/intro');
} else if (session && inAuthGroup) {
  router.replace('/(tabs)');
}
```

Register `<Stack.Screen name="intro" options={{ headerShown: false }} />`.

Signed out, every launch: splash → intro → login. Signed in: `/intro?replay=1` pushes
and the gate leaves it alone.

### The screen

A horizontal `pagingEnabled` `ScrollView` with 3 slides — the screen's only scroller,
per the one-scroller-per-screen rule in `AGENTS.md`. Each slide is a tinted circle
(with `overflow: 'hidden'`, required for rounded corners on Android) holding a large
Tabler icon, a headline, and one line of body text. Page dots interpolate from a
Reanimated shared value fed by `useAnimatedScrollHandler`, so they track the drag
rather than snapping. Mount animation uses `<Appear>`, never Reanimated `entering=`.

Slides:

1. **Learn your syllabus** — chapters and topics for your standard.
2. **Practice and test yourself** — practice sets and tests for every chapter.
3. **Track your progress** — see how far you've come.

Controls: "Skip" top-right, dots centred, primary button reading "Next" and becoming
"Get started" on the last slide.

### Two modes

| | Signed out (`/intro`) | Replay (`/intro?replay=1`) |
| --- | --- | --- |
| Skip button | shown | hidden |
| Final CTA label | "Get started" | "Done" |
| Exit action | `router.replace('/(auth)/login')` | `router.back()` |

Exiting with `replace` keeps the carousel off the stack, so the Android back button on
`login` exits the app rather than returning to the slides.

### Profile entry point

**`app/(tabs)/profile.tsx`** — a `variant="secondary"` "View intro" button added to the
existing edit-buttons group, calling `router.push('/intro?replay=1')`.

### Known trade-off

Showing the carousel on every signed-out launch means a user who signs out watches it
again before logging back in. This was chosen deliberately. If it grates during
testing, gating it behind a `expo-secure-store` "seen" flag is a two-line change to
the root gate — the replay route and Profile entry keep working unchanged.

---

## Testing

**Automated (backend, vitest — follows `src/utils/otp.test.ts`):**

- `POST /api/auth/sign-in/email-otp` returns 404.
- `POST /api/auth/email-otp/send-verification-otp` returns 404.
- `POST /api/auth/email-otp/request-password-reset` returns 200 for an unregistered
  email and sends no mail.
- `sendVerificationOTP` with `type: 'forget-password'` routes to
  `mailer.sendPasswordResetOtp`.

**Manual, on an Android device** — this is where the platform gotchas surface:

- Full reset: request → read the code from the server log (`ConsoleMailer`) → verify →
  set a new password → land on login with the success banner → sign in.
- Wrong code, expired code, and resend-during-cooldown each show the right message.
- Carousel: swipe through all 3 slides, dots track the drag, circle corners clip
  correctly, no dark flash behind fading elevated views.
- Back button at every step of both flows.
- Replay from Profile returns to Profile, with no Skip button and a "Done" CTA.
