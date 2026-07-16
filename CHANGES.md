# Change Log — Audit, Hardening & Student-App Pass

_Documented: 2026-07-16_

This document summarizes all changes currently in the working tree of `school-app`
(backend: Express 5 + Drizzle + better-auth; mobile: Expo SDK 54 / Expo Router).
The work is a **security / production-hardening + reliability pass** across the
backend, a **design-system + UX rebuild** of the mobile app, a toolchain migration
from **Bun → npm/tsx**, and new **local-dev tooling** (Docker + one-command setup).

**Scope:** 87 files changed (~2,600 insertions / ~4,100 deletions), plus new
untracked files (root monorepo tooling, Docker compose, data seeder, student
repository, mobile hooks/utils).

---

## ⚠️ Manual follow-ups required (not code-fixable)

These must be done by a human before/around deployment:

- **Rotate `BETTER_AUTH_SECRET`** in `backend/.env` — the old value was committed to
  disk and must be treated as compromised. Rotating invalidates existing sessions.
- **Untrack `expo-app/.env`** — it is still tracked in git. Run
  `git rm --cached expo-app/.env` (it is now in `.gitignore`; file stays on disk).
- **Real branding** — the app still ships the Expo template icon/splash and app name
  `student-app`. Needs design assets.
- **Set a strong `ADMIN_PASSWORD`** — the old `admin12345`/`admin123` will now fail
  `npm run seed:admin` (min 12 chars, trivial values blocked).
- **Run `npm run db:migrate`** before deploying — new migration `0002_*` drops the
  dead `admins` table.
- **Point mobile env at real hosts** — `expo-app/.env` uses `localhost:4000`
  (set your LAN IP for physical devices); `eas.json` preview/production have
  placeholder HTTPS URLs to replace.

---

## Backend

### Toolchain: Bun → npm + tsx
- `package.json`: `dev`/`start`/`seed:admin` now run under **`tsx`** (`tsx watch` / `tsx`)
  instead of Bun. Added `tsx@^4.19.2`. New scripts: `seed:data`, combined `seed`
  (admin + data), and `db:setup` (migrate + seed:admin).
- **Deleted** `backend/bun.lock`; **added** `backend/.npmrc` with `legacy-peer-deps=true`
  — load-bearing so `npm install` succeeds despite the `better-call` (better-auth)
  optional `zod@^4` peer vs the project's pinned `zod@^3`.

### Environment validation hardening (`src/config/env.ts`)
- **No shippable default secrets/origins.** `BETTER_AUTH_SECRET`, `CORS_ORIGIN`, and
  `ADMIN_EMAILS` no longer carry real/personal defaults; `ADMIN_EMAILS` defaults to
  empty (a misconfig grants nobody admin rather than a hardcoded email). Wildcard
  `CORS_ORIGIN='*'` removed.
- **Dev-only fallbacks via `.transform()`** (not schema defaults, so they can't leak to
  prod): dev gets localhost CORS and a `development-only-...` secret. Every
  non-development env must set these explicitly.
- **Empty-string coercion** (`emptyToUndefined`): `VAR=` is treated as unset so fallback
  logic engages.
- **Stricter refinement scope**: secret + CORS rules now apply to *all* non-development
  environments (production, staging, test); `isWildcardOrEmpty` rejects `*` even inside
  a comma list.
- **New auth rate-limit config**: `AUTH_RATE_LIMIT_WINDOW_MS` (default 900000),
  `AUTH_RATE_LIMIT_MAX` (default 10).
- **Upload size default lowered** 100 MB → 25 MB.

### App wiring & security middleware (`src/app.ts`)
- `trust proxy = 1` in production (correct Secure cookies + real client IP behind a load
  balancer).
- **Helmet hardened**: HSTS (1yr, includeSubDomains, preload) in prod only;
  `crossOriginResourcePolicy: cross-origin` so a separate web/admin origin can consume
  API/media.
- **Request-id middleware moved earlier** (before the logger) so pino-http, the
  `x-request-id` header, and error middleware share one id.
- **New `authRateLimitMiddleware` mounted on `/api/auth`** before the Better Auth
  handler — brute-force / credential-stuffing guard on login/signup/reset.
- **Removed static serving of `/uploads`** — media is now served from Cloudinary.
  ⚠️ Anything still pointing at local `/uploads/*` URLs will 404.

### Auth config (`src/auth/auth.ts`)
- Removed hardcoded production values: `baseURL` now `env.BETTER_AUTH_URL` (was a literal
  Render URL); `trustedOrigins` now computed (was hardcoded `studentapp://` / `exp://…`).
- Explicit session policy: 7-day `expiresIn`, 1-day rolling `updateAge`.
- Cookie hardening: `useSecureCookies`/`secure` gated on prod; `sameSite: 'none'` in prod
  (cross-site web-admin + native Expo clients) vs `'lax'` locally; `httpOnly: true`.

### Graceful shutdown & DB pool
- `src/server.ts`: async, idempotent shutdown (`shuttingDown` guard) that closes both the
  HTTP server **and** the DB pool, with a 10s force-exit timeout. Added
  `uncaughtException` / `unhandledRejection` handlers (log fatal, exit 1).
- `src/config/db.ts`: pool bounded — `max: 10`, `idleTimeoutMillis: 30000`,
  `connectionTimeoutMillis: 10000` — to fail fast instead of hanging.

### Data layer: generic base stack + pagination
- `repositories/base.repository.ts`: `BaseRepository<TTable>` made **generic and
  type-safe** (`$inferInsert`/`$inferSelect`), eliminating `as never` casts. Added
  `count()` for real pagination metadata, a secondary `asc(id)` sort tiebreaker (stable
  paging), and **Postgres error translation** — unique-violation `23505` → `ConflictError`
  (409), check-violation `23514` → `ValidationError` (no more generic 500s).
- `services/base.service.ts`: generic; `findMany` runs `findMany` + `count` in parallel and
  returns a full `PaginatedResult` (`items, total, totalPages, page, limit`).
- `controllers/base.controller.ts`: generic; `list` forwards the full `PaginatedResult`
  (previously dropped total/totalPages). Shared `getIdParam`/`readPaginationQuery` from
  `utils/pagination`.
- `types/pagination.ts`: `PaginatedResult<T>` gains `total` + `totalPages`.

### Transactional soft-delete cascades
Previously, deleting a parent orphaned its children (they stayed `deletedAt IS NULL` and
visible to students). Now each parent overrides `delete()` to soft-delete the whole
subtree atomically in a transaction:
- **topic** → cascades `topicImages`
- **test** → cascades `questions` + `options`
- **chapter** → cascades topics(+images), tests(+questions+options), practices
- **subject** → cascades chapters (reuses the chapter cascade)

### Student read-path extraction & scoring hardening
- **New `repositories/student.repository.ts`**: centralizes every student-facing query with
  the `deletedAt IS NULL` filter. Splits option reads into **public**
  (`listPublicOptionsByQuestions`, no `isCorrect`) vs **scoring**
  (`listScoringOptionsByQuestions`, server-side only) so answer correctness is never
  leaked before submission.
- `services/student.service.ts`: raw `db.select(...)` replaced with `studentRepository`
  calls. `submitTest` now **validates** every answer references a question in this test and
  an option in that question (else `ValidationError`), and scoring is robust to bad data
  (handles zero/multiple correct options via a correct-id set).

### Upload hardening
- `middlewares/upload.middleware.ts`: new `fileFilter` rejects any non-`image/`/`video/`/
  `audio/` MIME before buffering (blocks executables/archives/etc.); default max size
  100 MB → 25 MB.
- `routes/upload.routes.ts`: `/images` and `/media` collapsed into one route
  (`['/media', '/images']`); `/images` is a legacy alias.
- `services/upload.service.ts`: **orphan cleanup** — if the DB write fails after a Cloudinary
  upload, the just-uploaded asset is deleted (best-effort). Auto-`displayOrder` path retries
  up to 3× on unique-violation races; an explicit colliding order is rethrown.
- `storage/storage-service.ts`: `resourceTypeFor` no longer falls back to Cloudinary's
  permissive `'auto'` — unrecognized mimetypes now throw `ValidationError` (defence in
  depth).

### Error handling & info-leak prevention
- `middlewares/error.middleware.ts`: new `toAppError()` maps Multer `LIMIT_FILE_SIZE` → 413,
  other Multer errors → 400, unsupported-file-type → 400 (were 500s). **5xx responses now
  return a generic `"Internal server error"`** to the client (full detail/stack stay in
  logs) so internal/library errors don't leak. 4xx keep their real message.
- `errors/app-error.ts`: added `ConflictError` (409).
- `middlewares/authorize.middleware.ts`: `authorizeRoles` delegates the "is anyone signed
  in?" check to a shared `requireAuth`; unified 401 (unauthenticated) / 403 (wrong role).
- `middlewares/rate-limit.middleware.ts`: added the strict `authRateLimitMiddleware`
  (driven by the new `AUTH_RATE_LIMIT_*` env vars) with a structured 429 body.

### Express 5 compatibility (`req.query`/`req.params` are getter-only)
- `middlewares/validate.middleware.ts`: writes validated data to new
  `req.validatedParams` / `req.validatedQuery` instead of reassigning `req.params`/`req.query`.
- `types/express.d.ts`: declares the two new request fields.
- `utils/pagination.ts`: adds `readPaginationQuery(req)` (prefers validated query) and
  `getIdParam(req)` (normalizes a possibly-array `id`).
- `middlewares/request-logger.middleware.ts`: `genReqId` prefers the already-set `req.id` so
  logs/response header/error middleware share one request id.

### Input validation tightening
- **`.strict()` added to every create schema** (chapter, option, practice, question,
  standard, subject, test, topic, topic-image, student) — unknown properties are rejected
  rather than silently stripped. `update*` inherit strictness via `.partial()`.
- `validators/student.validator.ts`: `submitTestSchema.answers` min changed `0 → 1` (empty
  submissions rejected); `setStandardSchema` strict.
- `validators/common.validators.ts`: removed unused `nullableText`; documented shared
  `positiveOrder` coercer, now reused by `topic`/`topic-image` validators.

### Schema / migrations (`admins` table removed)
- **Deleted** `db/schema/admins.ts`; new migration
  `db/migrations/0002_chilly_unus.sql` = `DROP TABLE "admins" CASCADE;`. Admin identity is
  now driven purely by the `ADMIN_EMAILS` allowlist. Removed from the schema barrel
  (`schema/index.ts`) and `relations.ts`.

### New local-dev tooling
- **`docker-compose.yml`** (new): local Postgres 16-alpine (`school-app-postgres`) on host
  port **5433** (deliberately not 5432, to stay isolated from the CRM's `crms-pg`), named
  volume `school-app-pgdata`, `pg_isready` healthcheck, db `student_app`.
- **`scripts/seed-data.ts`** (new): sample-content seeder (`npm run seed:data`). Inserts a
  full NCERT-style tree for Classes 6/7/8 across Mathematics/Science/English
  (standards → subjects → chapters → topics → tests(+questions/options) → practices).
  **Destructive/idempotent** — clears content tables + `studentProfiles` in a transaction,
  then re-inserts. Never touches auth/user tables.
- **`scripts/seed-admin.ts`**: fail-closed `ADMIN_PASSWORD` (no default, min 12,
  `TRIVIAL_PASSWORDS` blocklist); `safeParse` so failures log validation messages only,
  never the secret.

### Docs
- `.env.example`: documents the new required-outside-dev vars, `openssl rand -base64 48`
  hint, emptied `ADMIN_PASSWORD` with strength requirements, auth rate-limit vars, 25 MB
  upload size.
- `README.md`: upload endpoint updated to `POST /api/uploads/media` (accepts
  image/video/audio) with `/api/uploads/images` as a legacy alias.

---

## Mobile app (`expo-app/`)

### Design system / theming
- `constants/theme.ts`: single source of design tokens — semantic colors (`success`,
  `danger`, `warning`, `border`, `muted`, `card`, `link`, `onTint`), `Spacing`, `Radius`,
  `FontSizes`, `FontWeights`, `MIN_TOUCH_TARGET` (44pt), `Brand`. Brand accent changed from
  teal to blue/indigo (fixes invisible primary buttons in dark mode).
- `components/themed-text.tsx`: added `caption`/`small` types, wired to tokens, `link` color
  from theme, `title` lineHeight 32 → 40 (descenders no longer clipped).
- `components/ui/button.tsx`, `card.tsx`, `error-view.tsx`: token-based radius/spacing/font,
  semantic colors instead of hardcoded hex, `MIN_TOUCH_TARGET`, full accessibility props;
  `error-view` container is `accessibilityRole="alert"`.
- `components/ui/icon-symbol.tsx`: trimmed unused SF-Symbol mappings; added
  `eye.fill`/`eye.slash.fill` (password toggle) and `tray.fill` (empty states).

### UI primitives — new capabilities
- `components/ui/input.tsx`: `forwardRef`, optional `label`, inline `error` display, and a
  show/hide-password eye toggle with accessibility.
- `components/ui/screen.tsx`: safe-area insets (`useSafeAreaInsets`), pull-to-refresh
  (`onRefresh`/`refreshing` → themed `RefreshControl`), `keyboardShouldPersistTaps="handled"`,
  proper centered mode.
- `components/ui/empty-state.tsx` (new): reusable icon + title + hint empty block.
- `components/haptic-tab.tsx`: haptics on tab press now fire on Android too.

### Networking — resilient, cancelable layer + reusable hook
- `lib/api.ts`: added `ApiError.isAuthExpired` (401). Every method accepts `RequestOptions`
  (so callers can pass an `AbortController` signal); `AbortError` re-thrown (cancellations
  propagate) instead of masked; on 401 the bearer token is cleared and `authClient.signOut()`
  is called so the auth gate redirects. Error envelopes surface `body.errors`.
- `lib/auth.ts`: `authClient.baseURL` now uses `API_BASE_URL` (was a hardcoded Render URL);
  `getBearerToken` returns `string | null`.
- `hooks/use-api.ts` (new): lightweight fetch hook — cancellation on unmount/fetcher change,
  stale-result guarding, `enabled` gating for `[id]` screens, retry on network/5xx,
  pull-to-refresh, imperative `setData`, and an `authExpired` flag.
- `lib/format.ts` (new): `formatDuration(minutes)` → "45 min" / "1 hr" / "1 hr 30 min".

### Screens
- `app/_layout.tsx`: added a root **`ErrorBoundary`** (render crash → recovery screen instead
  of a blank white screen); removed the deleted `standard/[id]` route.
- `app/(auth)/login.tsx` & `signup.tsx`: `KeyboardAvoidingView` + `ScrollView`, inline
  per-field validation (replacing blanket alerts), focus chaining via refs, autofill hints,
  password visibility toggles. Removed the erroneous post-social-signin `router.replace("/")`
  (now relies on the root auth gate) and fixed the `failed2` typo; signup drops the unused
  `github` provider. `API_BASE_URL` hint hidden outside dev.
- `app/(tabs)/index.tsx` (Learn/Home): migrated to the `useApi` hook + `FlatList` +
  pull-to-refresh, `EmptyState`, safe-area padding, accessibility, `AbortSignal`. Now fetches
  the student's own standard via `getMe()` and lists subjects directly.
- `app/(tabs)/profile.tsx`: `useApi` + pull-to-refresh; `expo-image` avatar (`contentFit:
  cover`, clipped); backend URL hidden outside dev.
- `app/choose-standard.tsx`: onboarding standard-picker — `useApi` + pull-to-refresh,
  `EmptyState`, accessibility; selection (`setMyStandard` → redirect to tabs) unchanged.
- `app/subject/[id].tsx`, `chapter/[id].tsx`, `topic/[id].tsx`, `practice/[id].tsx`:
  `FlatList`/`useApi` + pull-to-refresh, `EmptyState`, safe-area padding, accessibility, and
  design tokens. Fixed hardcoded/near-invisible colors (`#999` icon, `#888222`/`#dc2626`
  tints) to themed values; extracted `formatDuration` into shared `lib/format`.
- `app/test/[id].tsx` (largest screen change): rebuilt as a virtualized `FlatList` with
  pull-to-refresh, extracted a `QuestionCard`, added **haptics** (selection tick, warning on
  incomplete submit, success/error on grade, 50% pass threshold), proper `radiogroup`/`radio`
  accessibility with correct/incorrect conveyed as text (not color alone), real `Pressable`
  (was `onTouchEnd` on a `View`) with `hitSlop`/`disabled`/min touch target, and themed
  danger/success/border colors.
- **Deleted** `app/standard/[id].tsx` — the old subjects-per-standard screen; standard
  selection moved to `choose-standard.tsx` and subject listing moved into the Learn tab, so
  the intermediate route is no longer reachable.

### Config, env & security
- `.env.example`: replaced a real committed LAN IP (`192.168.1.11`) with generic
  `localhost`/placeholder guidance.
- `.gitignore`: now ignores `.env` (was only `.env*.local`).
- `eas.json`: `preview`/`production` profiles got `env` blocks with `EXPO_PUBLIC_API_URL`
  placeholders + TODOs (HTTPS only, "never cleartext http").
- `package.json`: `start` now uses `expo start --go`; removed the `reset-project` script and
  the `expo-network` dependency.

### Removed Expo template boilerplate
Deleted unused starter files: `components/external-link.tsx`, `hello-wave.tsx`,
`parallax-scroll-view.tsx`, `ui/collapsible.tsx`, `scripts/reset-project.js`, and the
`react-logo*.png` / `partial-react-logo.png` assets.

---

## Root monorepo tooling (new)

- **`package.json`** (root): private "Monorepo orchestrator". Scripts: `setup`
  (`scripts/setup.mjs`), `install:all`, `dev` (backend + app together via `concurrently`),
  `dev:backend`, `dev:app`, `db:setup`, `seed`, `seed:data`. Only dev dep is `concurrently`.
- **`scripts/setup.mjs`** (new): cross-platform (Windows + POSIX), Node-built-ins-only,
  one-command setup — installs deps in root/backend/expo-app, copies `.env.example` → `.env`
  where missing, then gated DB migrate + admin seed (skipped when a fresh placeholder
  `backend/.env` was just created), and prints next steps.
- **`.gitignore`** (root, new): ignores root `node_modules/`, logs, OS/editor cruft.

---

## Verification status

Per the audit notes, after this pass **backend typecheck** and **mobile typecheck + lint**
passed green. The follow-ups listed at the top of this document are the remaining
human-only items.
