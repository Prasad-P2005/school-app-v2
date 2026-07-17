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
  is: measure content height over the bridge and size the `WebView` to it,
  `scrollEnabled={false}`, plus `overflow: hidden` and `touch-action: pan-x` in the
  document CSS so vertical drags fall through to the outer `ScrollView`. If you need
  a list inside a scroll screen, render plain views (`.map`), not a `FlatList`.
