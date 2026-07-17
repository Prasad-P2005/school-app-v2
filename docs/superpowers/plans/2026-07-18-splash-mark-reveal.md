# Splash Self-Drawing Mark Reveal — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the splash logo's plain opacity fade with a self-drawing reveal — the white brand mark traces itself onto the cobalt background, floods solid, then clicks into place with a subtle scale-settle.

**Architecture:** Extract the logo's vector path `d` strings into shared exports so both the static `Logo` and a new animated `SplashMark` consume one source of truth. `SplashMark` renders `<Svg>` + `<Path>` and animates `strokeDashoffset` (the "pen" tracing the outer contour) plus `fillOpacity` (the "ink" flooding the full `evenodd` mark), driven by Reanimated shared values on the UI thread. `AppSplash` swaps its faded `<Logo>` for `<SplashMark>`.

**Tech Stack:** Expo SDK 54, React Native 0.81, `react-native-reanimated@~4.1.1` (v4, worklets 0.5.1), `react-native-svg@15.12.1`, TypeScript.

## Global Constraints

Copied verbatim from `expo-app/AGENTS.md` and the design spec — every task inherits these:

- Imperative Reanimated shared-values on the UI thread only. **No declarative `entering=` layout animations** (they flicker on Android's New Architecture).
- **No reliance on react-native-svg `<filter>` support** (unreliable on New Arch).
- `strokeDasharray`/`strokeDashoffset` values are in the SVG **viewBox coordinate space** (`0 0 1024 1024`), not rendered pixels — so `MARK_LENGTH` is size-independent.
- App is locked to light mode; splash background is Brand cobalt `#0140ED`.
- Honor the OS "reduce motion" setting (`useReducedMotion()`) — render the finished mark with no animation.
- No test runner is installed. Automated gates are `expo lint` and `tsc --noEmit`; behavior verification is **on-device/visual** (this is a motion component — no unit tests, per spec).
- All commands run from the `expo-app/` directory.

---

### Task 1: Extract shared path constants from `Logo`

Pull the three path `d` strings out of the inline `LOGO_XML` into named exports, so `SplashMark` (Task 2) can stroke the outer contour and fill the full mark from the same source. `Logo`'s rendered output stays byte-identical.

**Files:**
- Modify: `expo-app/components/ui/logo.tsx`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `export const LOGO_SQUIRCLE_D: string` — the cobalt squircle background path.
  - `export const MARK_OUTER_D: string` — the mark's outer swirl contour (first subpath); the animated stroke guide.
  - `export const MARK_FULL_D: string` — the complete mark (both subpaths), for `fillRule="evenodd"` fill.
  - `export function Logo({ size }: { size?: number }): JSX.Element` — unchanged signature/behavior.

- [ ] **Step 1: Replace the file contents**

Rewrite `expo-app/components/ui/logo.tsx` to source the XML from named constants. The three `d` strings are copied exactly from the current inline `LOGO_XML`; `MARK_FULL_D` concatenates the outer and inner subpaths with no separator, reproducing the original single `<path d="…ZM503…">` exactly.

```tsx
/**
 * The app logo — a cobalt squircle with the white brand mark, drawn from vector
 * data so it stays crisp at any size. The drop-shadow filters from the source
 * SVG are intentionally dropped: react-native-svg's `<filter>` support is
 * unreliable on the New Architecture, and the flat mark reads cleanly without
 * them. Placed on a `#0140ED` background the squircle blends in and only the
 * white mark shows, which is how the splash uses it.
 *
 * The path `d` strings are exported (not just inlined) so the animated splash
 * (`components/ui/splash-mark.tsx`) can stroke the outer contour and fill the
 * full mark from this single source of truth.
 */
import { SvgXml } from 'react-native-svg';

/** Cobalt squircle background path (viewBox `0 0 1024 1024`). */
export const LOGO_SQUIRCLE_D =
  'M29 512C29 331.433 29 241.148 67.8257 173.9C93.261 129.845 129.845 93.261 173.9 67.8257C241.148 29 331.433 29 512 29C692.567 29 782.852 29 850.1 67.8257C894.154 93.261 930.739 129.845 956.174 173.9C995 241.148 995 331.433 995 512C995 692.567 995 782.852 956.174 850.1C930.739 894.154 894.154 930.739 850.1 956.174C782.852 995 692.567 995 512 995C331.433 995 241.148 995 173.9 956.174C129.845 930.739 93.261 894.154 67.8257 850.1C29 782.852 29 692.567 29 512Z';

/**
 * The brand mark's outer swirl contour (first subpath). Split out so the splash
 * can stroke-animate just this contour as a self-drawing "pen"; stroking the
 * full mark would draw the inner counter at the same time and look busy.
 */
export const MARK_OUTER_D =
  'M639.358 302.442C653.61 288.812 676.077 288.75 690.401 301.986L691.76 303.301L696.392 308.159C743.319 358.635 760.806 417.456 756.321 474.903C751.77 533.159 724.886 588.096 687.381 631.51C649.898 674.894 599.856 709.062 545.763 723.891C490.99 738.904 431.086 734.118 379.085 697.41C334.981 666.272 318.19 615.953 317.049 567.069C292.3 554.931 266.258 539.843 238.935 521.496L231.715 516.594L230.177 515.484C214.665 503.634 211.118 481.7 222.424 465.599C233.733 449.497 255.754 445.128 272.401 455.364L274.002 456.402L280.58 460.875C296.948 471.865 312.566 481.394 327.417 489.62C336.997 456.001 352.871 423.72 373.785 397.114C405.115 357.253 452.09 325.375 509.638 330.132C561.474 334.418 599.774 361.158 619.543 398.893C638.687 435.434 638.969 479.391 622.239 517.192C605.183 555.731 570.556 587.836 520.748 601.065C484.902 610.585 442.908 609.932 395.524 597.183V597.2C376.664 592.123 356.896 585.113 336.238 576.007C331.604 573.964 327.571 577.084 336.238 582.501C360.632 599.816 394.998 614.329 404.943 619.2C409.643 626.802 415.471 633.039 422.151 637.754C452.893 659.456 488.854 663.433 525.968 653.258C563.763 642.898 601.643 617.914 631.025 583.905C660.384 549.923 679.312 509.206 682.431 469.257C685.375 431.563 674.497 392.84 641.727 357.65L638.489 354.259L637.195 352.864C624.301 338.267 625.113 316.072 639.358 302.442Z';

/** The mark's inner counter (second subpath); rendered as a hole via evenodd. */
const MARK_INNER_D =
  'M503.468 403.17C479.691 401.205 454.598 413.722 432.302 442.087C415.322 463.691 402.474 491.761 395.923 520.646C442.585 536.598 477.36 536.706 501.523 530.289C529.495 522.861 546.268 506.042 554.341 487.803C562.738 468.826 561.877 448.147 553.734 432.605C546.218 418.256 531.086 405.455 503.468 403.17Z';

/** The complete white brand mark (both subpaths), drawn with fill-rule evenodd. */
export const MARK_FULL_D = `${MARK_OUTER_D}${MARK_INNER_D}`;

const LOGO_XML = `<svg viewBox="0 0 1024 1024" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="${LOGO_SQUIRCLE_D}" fill="#0140ED"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="${MARK_FULL_D}" fill="#ffffff"/>
</svg>`;

export function Logo({ size = 96 }: { size?: number }) {
  return <SvgXml xml={LOGO_XML} width={size} height={size} />;
}
```

- [ ] **Step 2: Lint and typecheck**

Run (from `expo-app/`):
```bash
npx expo lint
npx tsc --noEmit
```
Expected: both pass with no new errors related to `logo.tsx`.

- [ ] **Step 3: Verify `Logo` still renders identically**

`Logo` is used in the app's headers/other screens. Start the app and confirm the logo looks exactly as before (cobalt squircle + white mark, crisp):
```bash
npm run web
```
Expected: no visual change anywhere `Logo` appears. (Output is the same XML string as before, so this is a sanity check, not a behavior change.)

- [ ] **Step 4: Commit**

```bash
git add expo-app/components/ui/logo.tsx
git commit -m "refactor: export logo path constants for splash animation"
```

---

### Task 2: Build `SplashMark` and wire it into the splash

Create the animated component and swap it into `AppSplash`. `SplashMark`'s only real render context is the splash, so building it and wiring it are one deliverable — verified together on-device.

**Files:**
- Create: `expo-app/components/ui/splash-mark.tsx`
- Modify: `expo-app/components/ui/app-splash.tsx`

**Interfaces:**
- Consumes: `LOGO_SQUIRCLE_D`, `MARK_OUTER_D`, `MARK_FULL_D` from `@/components/ui/logo` (Task 1); `Brand` from `@/constants/theme`.
- Produces: `export function SplashMark({ size }: { size?: number }): JSX.Element` (default `size` 132).

- [ ] **Step 1: Create `expo-app/components/ui/splash-mark.tsx`**

`MARK_LENGTH` is the measured arc length of `MARK_OUTER_D` (2707.4 viewBox units, computed by flattening its cubic segments), rounded up to `2710` so the trace never clips short. A single `progress` per phase (`draw`, `fill`, `settle`) drives the animated props; the stroke fades out as the fill fades in so no half-width stroke halo lingers outside the mark edge.

```tsx
import { useEffect } from 'react';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { LOGO_SQUIRCLE_D, MARK_FULL_D, MARK_OUTER_D } from '@/components/ui/logo';
import { Brand } from '@/constants/theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);

// Arc length of MARK_OUTER_D in viewBox units (0..1024), measured by flattening
// its cubic segments (~2707.4). Rounded up so the stroke never clips short of a
// full trace. Size-independent: strokeDasharray shares the path's coordinate
// space (the 1024x1024 viewBox), not the rendered pixel size.
const MARK_LENGTH = 2710;

/**
 * Animated splash logo: the white brand mark draws itself onto the cobalt
 * squircle like a single pen stroke, floods solid, then clicks into place with
 * a subtle scale-settle. Driven imperatively on the UI thread (shared values +
 * withTiming) per the project's Android New-Architecture constraints — no
 * declarative `entering=` animations, no react-native-svg `<filter>`s. Honors
 * the OS "reduce motion" setting by rendering the finished mark immediately.
 */
export function SplashMark({ size = 132 }: { size?: number }) {
  const reduceMotion = useReducedMotion();
  const draw = useSharedValue(reduceMotion ? 1 : 0);
  const fill = useSharedValue(reduceMotion ? 1 : 0);
  const settle = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      draw.value = 1;
      fill.value = 1;
      settle.value = 0;
      return;
    }
    // Trace the outline, flood the fill overlapping its tail, then a tiny
    // up-and-back scale bump to settle it into place.
    draw.value = withTiming(1, { duration: 900, easing: Easing.inOut(Easing.cubic) });
    fill.value = withDelay(700, withTiming(1, { duration: 350, easing: Easing.out(Easing.cubic) }));
    settle.value = withDelay(
      880,
      withSequence(
        withTiming(1, { duration: 130, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 130, easing: Easing.in(Easing.quad) }),
      ),
    );
  }, [reduceMotion, draw, fill, settle]);

  // The "pen": trace the outer contour (dashoffset MARK_LENGTH -> 0), fading out
  // as the fill takes over so no half-stroke halo remains outside the edge.
  const strokeProps = useAnimatedProps(() => ({
    strokeDashoffset: MARK_LENGTH * (1 - draw.value),
    strokeOpacity: 1 - fill.value,
  }));

  // The "ink": the full evenodd mark fading in solid.
  const fillProps = useAnimatedProps(() => ({
    fillOpacity: fill.value,
  }));

  const settleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + 0.03 * settle.value }],
  }));

  return (
    <Animated.View style={settleStyle}>
      <Svg width={size} height={size} viewBox="0 0 1024 1024">
        <Path d={LOGO_SQUIRCLE_D} fill={Brand} />
        <AnimatedPath
          d={MARK_OUTER_D}
          stroke="#fff"
          strokeWidth={26}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          strokeDasharray={MARK_LENGTH}
          animatedProps={strokeProps}
        />
        <AnimatedPath
          d={MARK_FULL_D}
          fill="#fff"
          fillRule="evenodd"
          animatedProps={fillProps}
        />
      </Svg>
    </Animated.View>
  );
}
```

- [ ] **Step 2: Swap `SplashMark` into `expo-app/components/ui/app-splash.tsx`**

Replace the `<Appear><Logo/></Appear>` block with `<SplashMark>` and drop the now-unused `Appear`/`Logo` imports. Background and `StatusBar` are unchanged.

```tsx
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';

import { SplashMark } from '@/components/ui/splash-mark';
import { Brand } from '@/constants/theme';

/**
 * Full-screen branded splash shown while the app finishes booting — after the
 * OS splash hides (fonts loaded) but before the auth session has resolved. Its
 * cobalt background matches the native splash configured in app.json, so the
 * hand-off from the system splash to this React view has no colour flash. The
 * brand mark draws itself on over the same blue (see `SplashMark`).
 */
export function AppSplash() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <SplashMark size={132} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Brand,
  },
});
```

- [ ] **Step 3: Lint and typecheck**

Run (from `expo-app/`):
```bash
npx expo lint
npx tsc --noEmit
```
Expected: both pass with no errors in `splash-mark.tsx` or `app-splash.tsx`.

- [ ] **Step 4: Observe the reveal on-device**

The splash only shows briefly (while `isPending`). To inspect the full animation, temporarily force it: in `expo-app/app/_layout.tsx`, just below the `fontsReady` guard, add `return <AppSplash />;` (remember to import `AppSplash` — it already is) so the app renders the splash indefinitely. Then run:
```bash
npm run android   # primary target — New-Arch sensitive
```
Expected sequence: white line traces the swirl (~0.9s) → fill floods solid (~0.7–1.05s) → a barely-there scale bump settles it → mark holds static.

Confirm on Android specifically:
- The trace renders as one clean line (no busy double-draw from the inner counter).
- The fill hands off with no flash and **no thin white halo** outside the mark edge.
- No dark shadow-box artifact.

Then repeat on iOS and web:
```bash
npm run ios
npm run web
```

- [ ] **Step 5: Check draw direction; flip if it reads backwards**

If the line traces from an unnatural end (looks like it's drawing in reverse), change the stroke offset line in `splash-mark.tsx` to reveal from the other end:
```tsx
strokeDashoffset: -MARK_LENGTH * (1 - draw.value),
```
Re-run Step 4's Android check and keep whichever direction reads as a natural pen stroke.

- [ ] **Step 6: Verify reduce-motion**

Enable "Reduce Motion" in the OS accessibility settings (Android: Settings → Accessibility → Remove animations; iOS Simulator: Settings → Accessibility → Motion → Reduce Motion), reload, and confirm the finished filled mark appears immediately with no draw, fill-fade, or scale bump.

- [ ] **Step 7: Revert the temporary force-render**

Remove the temporary `return <AppSplash />;` line added to `app/_layout.tsx` in Step 4. Confirm the app boots normally (splash shows only during auth resolution, then routes to login/tabs).

- [ ] **Step 8: Commit**

```bash
git add expo-app/components/ui/splash-mark.tsx expo-app/components/ui/app-splash.tsx
git commit -m "feat: self-drawing brand mark reveal on splash"
```

---

## Self-Review

**1. Spec coverage:**
- Component structure (extract `d` exports, new `SplashMark`, swap in `AppSplash`, `Logo` untouched) → Task 1 + Task 2. ✓
- Split path (outer stroke / full evenodd fill) → Task 1 constants + Task 2 render. ✓
- Precomputed hardcoded `MARK_LENGTH`, no runtime `getTotalLength`, no new dependency → Task 2 Step 1 (2710). ✓
- Three phases (draw 0–900ms inout-cubic / fill 700–1050ms out-cubic / settle 880–1140ms) → Task 2 Step 1 `useEffect`. ✓
- Stroke fades out as fill floods (halo fix) → `strokeProps.strokeOpacity: 1 - fill.value`. ✓
- Reduce-motion renders finished mark immediately → Task 2 Step 1 + verified Step 6. ✓
- Draw-direction flip recipe → Task 2 Step 5. ✓
- Early-unmount / no-block-on-animation → inherent (splash unmounts when `isPending` clears; no code holds it). ✓
- Hold static after reveal, no idle loop → no looping animation authored. ✓
- Testing: Android-primary + iOS + web + reduce-motion → Task 2 Steps 4–6. ✓
- Out of scope (app.json, squircle animation, idle loop) → none added. ✓

**2. Placeholder scan:** No TBD/TODO; every code step shows complete code; commands have expected output. ✓

**3. Type consistency:** `SplashMark({ size }: { size?: number })` consumes `LOGO_SQUIRCLE_D` / `MARK_OUTER_D` / `MARK_FULL_D` exactly as exported in Task 1; `Brand` imported as in existing `app-splash.tsx`. Animated prop names (`strokeDashoffset`, `strokeOpacity`, `fillOpacity`, `strokeDasharray`) are react-native-svg `Path` props. ✓
