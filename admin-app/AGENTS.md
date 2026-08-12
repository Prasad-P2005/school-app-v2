> **Temporary workflow (delete when done):** while the app is being migrated onto
> the plum design system, follow `TEMP-UI-MIGRATION-WORKFLOW.md` — todos,
> measure-the-mockup, tokens-first, verify-then-claim. Delete that file and this
> pointer once §10 of `docs/DESIGN_SYSTEM.md` has no migration follow-ups left.

# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v54.0.0/ before writing any code.

## Android gotchas (render fine on web, break on Android)

- **Rounded corners need `overflow: 'hidden'`.** On Android, `borderRadius` alone
  doesn't clip; corners render square (web clips natively). Add `overflow: 'hidden'`
  to any rounded View that shows a background/child (e.g. the tab-bar pill in
  `components/ui/app-tab-bar.tsx`).
- **Don't use Reanimated `entering=` (FadeInDown etc.) for intro animations.** The
  declarative layout-animation system flickers/glitches on Android's New Architecture.
  Use `components/ui/appear.tsx` (`<Appear>`) instead — a UI-thread mount animation
  (shared value + `withTiming`) that's smooth cross-platform and honours reduce-motion.
- **Animating opacity over an elevated view flashes a dark box.** On Android an
  `elevation` shadow (e.g. `Shadows.card`) is drawn as a solid dark rectangle while
  a view — or any ancestor — fades, because the alpha is applied per-primitive.
  Set `needsOffscreenAlphaCompositing` on the fading view so the subtree composites
  offscreen first (already done in `<Appear>`). Applies to any custom opacity fade
  wrapping a `Card`/elevated surface.
- **Never nest a scrollable inside a `ScrollView` — the two-scrolls bug.** A
  `WebView`, `ScrollView`, or `FlatList` placed inside `Screen`/`ScrollView` gives
  two competing scroll regions: dragging over the inner one scrolls it instead of
  the page, so the outer header looks "stuck". Each screen gets exactly **one**
  scroller. For the topic-page `WebView` (`components/rich-content.tsx`) the pattern
  is: measure content height over the bridge and size the `WebView` to it, and
  `scrollEnabled={false}`. On **Android** that is not enough: under the New
  Architecture (Fabric) the native `WebView` consumes the whole touch stream (RN
  registers no touch emitter for it), so a drag starting over the content never
  reaches the outer `ScrollView` and the page won't scroll. The fix is to wrap the
  `WebView` in a `View` with `pointerEvents={Platform.OS === 'android' ? 'none' : 'auto'}`
  so the subtree is transparent to touch on Android and the `ScrollView` gets the
  drag. Cost on Android only: in-content link taps / horizontal equation panning go
  inert (iOS keeps both). Do **not** reach for `nestedScrollEnabled` to fix this —
  on Android that prop makes the `WebView` call `requestDisallowInterceptTouchEvent`,
  which *blocks the parent `ScrollView`* and makes the bug worse. If you need a list
  inside a scroll screen, render plain views (`.map`), not a `FlatList`.

## Splash screen

The splash is two stages: the **native** OS splash (expo-splash-screen) that shows
before JS loads, then a **JS** self-drawing brand mark (`components/ui/app-splash.tsx`
→ `splash-mark.tsx`) that draws itself over the same cobalt (`#0140ED`). The native
stage is meant to be a plain blue bridge with **no icon**, so the hand-off to the
drawing mark has nothing to un-draw.

- **The native splash icon is intentionally transparent — don't "fix" it away.**
  `@expo/prebuild-config` hardcodes `windowSplashScreenAnimatedIcon → @drawable/splashscreen_logo`
  plus `android:windowSplashScreenBehavior = icon_preferred`, so Android 12+ *always*
  reserves and shows a splash icon here; there is no plugin option to omit it. Two
  traps: giving `expo-splash-screen` **no `image`** leaves the `splashscreen_logo`
  drawable ungenerated → `resource drawable/splashscreen_logo not found` at
  `processReleaseResources` (release build fails); giving it a **visible `image`**
  makes that icon flash for ~1s before the JS mark draws. The fix for both is a
  fully **transparent** icon: `assets/images/splash-blank.png` (512×512 transparent
  RGBA) is wired as `image` for both light and dark in `app.json`. It must be a real
  RGBA PNG — a 1×1 gray+alpha PNG crashes prebuild's Jimp image pipeline. After any
  change here, regenerate with `npx expo prebuild --clean --platform android` (the
  `android/` folder is gitignored/generated — never hand-edit or commit it).
- **The JS draw plays for `SPLASH_MARK_DURATION_MS`, not until auth resolves.** The
  mark's draw/fill/settle takes ~1.14s; `authClient.useSession()` can resolve
  `isPending` from SecureStore in far less, which would cut the animation off. The
  root layout (`app/_layout.tsx`) holds `<AppSplash>` until both the mark's exported
  duration has elapsed and the session has resolved. If you retune the animation
  timings in `splash-mark.tsx`, update `SPLASH_MARK_DURATION_MS` alongside them.
