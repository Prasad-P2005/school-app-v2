# Task F6 Report — Onboarding gate + route registration + index cleanup

**Date:** 2026-07-18

---

## Files Changed

### Created
- `expo-app/hooks/use-onboarding-gate.ts`

### Modified
- `expo-app/app/(tabs)/_layout.tsx`
- `expo-app/app/_layout.tsx`
- `expo-app/app/(tabs)/index.tsx`

---

## What changed in each file

### `expo-app/hooks/use-onboarding-gate.ts` (new file)
Full content as specified in Step 1 of the plan. Calls `api.getMe`, checks `me.onboarding.complete`; if complete sets `complete=true` and `ready=true`; otherwise resolves the start step via `resolveStartStep(me, loadDraft())`, calls `router.replace(STEP_ROUTES[step])`, then sets `ready=true`. On error, sets `ready=true` to avoid a blank-screen hang. Returns `{ ready, complete }`.

### `expo-app/app/(tabs)/_layout.tsx` (replaced)
The previous file only rendered `<Tabs>` with no gate. Replaced with the spec version:
- Imports `Loading` and `useOnboardingGate`.
- Calls `useOnboardingGate()` to get `{ ready, complete }`.
- Returns `<Loading label="Loading…" />` until both `ready && complete`.
- Otherwise renders the `<Tabs>` with `AppTabBar` as before.

### `expo-app/app/_layout.tsx` (targeted edit)
Added one line inside the existing `<Stack>`, immediately after the `(tabs)` screen entry:
```tsx
<Stack.Screen name="(onboarding)" options={{ headerShown: false }} />
```
All other entries (auth, tabs, choose-standard, subject, chapter, topic, test, practice), all splash/font/auth-gate logic, the `ErrorBoundary`, and the styles are untouched.

### `expo-app/app/(tabs)/index.tsx` (targeted edit)
Replaced the fetcher's redirect block. The old block had:
```ts
if (!me.standardId) {
  router.replace('/choose-standard');
  return { name: me.name, image: me.image, standardName: null, subjects: [] };
}
const data = await api.listSubjects(me.standardId, { signal });
```
The new block removes the guard and casts:
```ts
// The onboarding gate guarantees a verified profile with a standard set
// before the tabs mount, so standardId is present here.
const data = await api.listSubjects(me.standardId as string, { signal });
```

**Router import decision:** `router` (imported from `expo-router`) is still used in three other places in the file — `router.push('/subject/${subjects[0].id}')` (line 104), `router.push('/choose-standard')` (line 110), and `router.push('/subject/${item.id}')` (line 166). The import was NOT removed.

---

## TypeScript check

`npx tsc --noEmit` (run in `expo-app/`) — **PASSED** with zero output (no errors or warnings).

---

## Concerns

None. All four steps completed cleanly. The `(onboarding)` route group must exist as a directory under `expo-app/app/` (created by a prior task) for the Stack.Screen registration to be meaningful at runtime; this task only adds the declaration, which is correct regardless of whether the directory exists yet (tsc does not validate route group directories).
