# Splash Animation — Self-Drawing Mark Reveal

**Date:** 2026-07-18
**Status:** Approved (design)

## Goal

Replace the plain opacity fade-in of the splash logo with a distinctive,
on-brand "self-drawing" reveal: the white brand mark traces itself onto the
cobalt background like a single confident pen stroke, then floods solid. The
mark is a spiral/swirl, so a draw-on reveal reads as intentional and premium in
a way a fade never does.

## Context

`components/ui/app-splash.tsx` shows a full-screen cobalt (`#0140ED`) view with
the white brand mark while the app boots — after the native OS splash hides
(fonts loaded) but while the Better Auth session resolves (`isPending` in
`app/_layout.tsx`). Today the mark fades in via `<Appear offset={0}>` (a 320ms
cubic-out opacity fade). This work replaces that fade with the reveal below.

Hard constraints (from `expo-app/AGENTS.md`), all honored by this design:

- Imperative Reanimated shared-values on the UI thread only. No declarative
  `entering=` layout animations (they flicker on Android's New Architecture).
- No reliance on react-native-svg `<filter>` support (unreliable on New Arch).
- Opacity fades over elevated views need `needsOffscreenAlphaCompositing`
  (not relevant here — the splash mark is not an elevated/`elevation` surface —
  but noted for awareness).

## Approach

Self-drawing stroke: animate `strokeDashoffset` on a stroked copy of the mark's
outer contour so a white line traces the swirl, then cross-fade the solid fill
in behind the completed line. Pure UI-thread animated props via
`useAnimatedProps` — no filters, no declarative animations.

### Component structure

- `components/ui/logo.tsx` — the static `Logo` (used in headers and elsewhere)
  stays behaviorally unchanged. Extract the raw path `d` strings into shared
  exports so both the static logo and the animated splash consume the same
  vector data (single source of truth):
  - `LOGO_SQUIRCLE_D` — the cobalt squircle background path.
  - `MARK_OUTER_D` — the first subpath of the mark (the swirl contour). Used as
    the animated **stroke** ("the pen").
  - `MARK_FULL_D` — the complete mark path (both subpaths), rendered with
    `fillRule="evenodd"`. Used as the **fill** ("the ink"), so its inner
    counter/hole renders correctly.
- `components/ui/splash-mark.tsx` — **new**. Renders `<Svg>` + `<Path>` (not
  `SvgXml`, since we must animate a path prop). Owns the reveal animation.
  Props: `{ size?: number }` (default 132 to match current usage).
- `components/ui/app-splash.tsx` — swap `<Appear offset={0}><Logo size={132} /></Appear>`
  for `<SplashMark size={132} />`. Background and `StatusBar` unchanged.

### Why split the path

The mark is a single `<path>` with two subpaths: the big swirl and an inner
counter (the `evenodd` hole). Stroking the whole path draws both subpaths at
once, which looks busy. Splitting lets us stroke only the outer contour as the
"pen" while the full `evenodd` path provides the correctly-holed fill.

`MARK_OUTER_D` is the substring of the mark `d` before its second `M` command
(`M503.468 ...`); `MARK_FULL_D` is the whole `d`.

### Path length

`strokeDasharray` needs the outer contour's total length. Precompute it **once**
(exact length of `MARK_OUTER_D`) and store it as a hardcoded, commented
constant `MARK_LENGTH` in `splash-mark.tsx`. Rationale: the vector is static, so
a runtime `getTotalLength()` (unreliable across react-native-svg platforms) and
a new dependency (`svg-path-properties`) are both avoidable. If the constant is
ever wrong the only symptom is dead time or clipping at the end of the draw —
easy to spot and re-measure.

### Animation phases

Driven by Reanimated shared values on the UI thread. Total ≈ 1.05s, one shot.

1. **Draw** (0 → 900ms): `AnimatedPath` on `MARK_OUTER_D`, `stroke="#fff"`,
   `fill="none"`, `strokeDasharray={MARK_LENGTH}`. Animate `strokeDashoffset`
   from `MARK_LENGTH → 0` via `useAnimatedProps`, `Easing.inOut(Easing.cubic)`.
   A white line traces the swirl.
2. **Fill flood** (≈700 → 1050ms): `Path` on `MARK_FULL_D`, `fill="#fff"`,
   `fillRule="evenodd"`, animated `fillOpacity 0 → 1` (~350ms), overlapping the
   tail of the draw so the traced line "floods" solid. The stroke stays
   underneath (the fill covers it).
3. **Settle** (≈900 → 1100ms): a subtle scale on the whole mark
   (`1 → 1.03 → 1`) for a tactile click-into-place. Transform-only (Android-safe).
   Applied as `transform: [{ scale }]` on the wrapping `Animated.View`.

A single `progress` shared value (0→1 over the full timeline via `withTiming`,
or a small set of chained/keyframed values) drives all three; derived styles map
progress sub-ranges to stroke offset, fill opacity, and settle scale. Exact
decomposition (one keyframed value vs. a few `withDelay`/`withTiming` values) is
an implementation detail for the plan.

### Reduce motion

Honor `useReducedMotion()` exactly like `Appear`: when set, render the finished
filled mark immediately — no draw, no fill fade, no settle scale.

## Edge cases

- **Draw direction:** the trace follows the path's point order. If it reads
  backwards on-device, flip by negating the offset (animate `0 → MARK_LENGTH`
  with `strokeDashoffset` seeded at `-MARK_LENGTH`, or reverse the mapping).
  One-line change; verify visually.
- **Early unmount:** if auth resolves mid-draw, the splash unmounts and cuts to
  the app. Acceptable — the native splash fade already smooths transitions, and
  we never block app entry on this animation.
- **After the reveal:** the mark holds static until `isPending` clears. No
  breathing/idle loop (waits are short; the reveal is a nicety, not a spinner).

## Testing

- **Android (primary, New-Arch-sensitive):** trace renders cleanly, fill hands
  off without a flash, no shadow-box artifact, settle reads as physical.
- **iOS:** same visual check.
- **Reduce-motion:** finished mark appears immediately, no motion.
- No unit tests — this is a visual/motion component; verification is on-device.

## Out of scope

- Changing the native (app.json) splash configuration or the cobalt color.
- Animating the squircle background (it matches the bg color; invisible on the
  splash).
- Any looping/idle animation after the reveal.
