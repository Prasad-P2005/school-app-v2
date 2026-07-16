# Student App — Design System

A single reference for the visual language of the student app: principles, tokens,
components, and screen patterns. The source of truth for tokens is
[`constants/theme.ts`](../constants/theme.ts); components live in
[`components/ui/`](../components/ui). When something here disagrees with the code,
the code wins — update this doc.

---

## 1. Principles

1. **Bold & playful, education-first.** Vivid colour, chunky rounded shapes, a
   friendly tone. The interface should feel energetic, not corporate.
2. **Full solid colour.** No gradients, no translucent fills. Every coloured
   surface is one flat, saturated colour. Chips, pills and buttons that sit on a
   coloured card are **solid white** with the accent punched through — never a
   semi-transparent overlay.
3. **Flat coloured surfaces.** Solid-colour cards and headers carry **no shadow**.
   Elevation (`Shadows.card` / `Shadows.floating`) is reserved for _neutral_
   surfaces and affordances on white screens (list `Card`s, `PlayButton`), not for
   the vibrant blocks.
4. **Light mode.** The app is locked to light (`userInterfaceStyle: "light"` in
   `app.json`). Design for light; dark tokens exist but are not a shipping target.
5. **Motion with intent.** Every tappable surface springs on press; lists stagger
   in; motion is gated behind reduced-motion. Nothing purely decorative moves.
6. **Accessible by default.** 44pt minimum touch target, contrast-aware
   foregrounds (see the yellow rule below), and `accessibilityLabel` /
   `accessibilityRole` / `accessibilityHint` on every interactive element.

---

## 2. Colour

### Brand / primary

| Token | Hex | Use |
| --- | --- | --- |
| `tint` | `#2493f5` (blue) | Primary actions, links, active states, avatars |
| `onTint` | `#ffffff` | Foreground on `tint` |

### The six-colour play palette (`Accents`)

Every subject / chapter / topic surface is coloured from this set. Pick with
`accentFor(id)` for a stable, deterministic colour per entity.

| Colour | `solid` | `onSolid` (text/icons on it) | `soft` | `softDark` |
| --- | --- | --- | --- | --- |
| 🔴 Red | `#f04b4c` | `#ffffff` | `#fde9e9` | `#3a1e1f` |
| 🔵 Blue | `#2493f5` | `#ffffff` | `#e5f1fe` | `#122740` |
| 🟡 Yellow | `#f6c218` | `#1b2a6b` (navy) | `#fdf3d1` | `#3a3212` |
| 🟣 Purple | `#7a56c1` | `#ffffff` | `#efe9fa` | `#221b39` |
| 🟢 Green | `#67bd6a` | `#ffffff` | `#e6f4e7` | `#16301a` |
| 🟠 Orange | `#f2994a` | `#ffffff` | `#fdeee0` | `#3a2a17` |

- **The yellow rule.** White is unreadable on yellow, so yellow carries a **dark
  navy** `onSolid`. Always drive foreground colour from `accent.onSolid`, never a
  hard-coded white — that is what keeps yellow legible.
- **Punching an accent onto white.** For a white chip/pill/arrow sitting on a
  coloured card, the glyph colour is: `onSolid` for a light accent (yellow),
  otherwise the accent's own `solid`. In code:
  `const onWhite = accent.onSolid.toLowerCase() !== '#ffffff' ? accent.onSolid : accent.solid;`
- `soft` / `softDark` are the pale tinted surfaces used only by the `soft` card
  variant on inner screens (e.g. list-row icon chips).

Helpers: `accentFor(id)`, `accentSurface(accent, scheme)`.

### Semantic

| Token | Light | Use |
| --- | --- | --- |
| `success` | `#16a34a` | Correct answers, online dot |
| `danger` | `#dc2626` | Errors, destructive actions |
| `warning` | `#d97706` | Cautions |

### Surfaces & text

| Token | Light | Use |
| --- | --- | --- |
| `background` | `#ffffff` | Page background |
| `card` | `#ffffff` | Card / sheet surface |
| `surface` | `#f1f3f6` | Muted inset panels: search field, video row, image bg |
| `text` | `#11181C` | Body text |
| `icon` / `muted` / `border` | `#687076` | Secondary icons & text |
| `navy` / `onNavy` | `#1b2a6b` / `#fff` | Reserved deep-indigo (legacy immersive) |
| `shadow` | `#101828` | Shadow colour for neutral elevation |

---

## 3. Spacing

4-based scale (`Spacing`). Use tokens, never magic numbers.

| xs | sm | md | lg | xl | xxl |
| --- | --- | --- | --- | --- | --- |
| 4 | 8 | 12 | 16 | 24 | 32 |

Screen gutter is `Spacing.lg` (16). You may compose tokens (e.g.
`Spacing.xxl + Spacing.lg`) when a layout genuinely needs it.

## 4. Radius

| sm | md | lg | xl | xxl | pill |
| --- | --- | --- | --- | --- | --- |
| 8 | 12 | 16 | 20 | 28 | 999 |

- Subject cards & sheets: `xxl` (28). Buttons, badges, chips: `pill`.
- Inset rows / images: `lg` (16). Icon chips: `md` (12).

## 5. Typography

Font family is **Poppins** (`@expo-google-fonts/poppins`). Weight is expressed via
`fontFamily` (Android ignores `fontWeight` on custom fonts), so use the `Fonts`
tokens: `regular` 400 · `medium` 500 · `semibold` 600 · `bold` 700.

Type scale (`FontSizes`) and the `ThemedText` `type` that ships each:

| `type` | size | weight | line-height | Use |
| --- | --- | --- | --- | --- |
| `title` | 32 | bold | 40 | Screen / hero titles |
| `display` | 28 | bold | 36 | Large greeting |
| `subtitle` | 20 | semibold | 28 | Section titles |
| `defaultSemiBold` | 16 | semibold | 24 | Emphasised body / row titles |
| `default` | 16 | regular | 24 | Body |
| `small` | 13 | regular | 18 | Meta, hints |
| `caption` | 12 | regular | 16 | Labels (0.7 opacity) |
| `link` | 16 | semibold | 24 | Inline links (uses `link` colour) |

Prefer `<ThemedText type="…">` over hand-rolled `<Text>`; reach for raw `Text`
only when the colour must be a non-theme value (e.g. `onSolid` on a coloured hero).

## 6. Elevation

`Shadows.card` (soft, subtle) and `Shadows.floating` (stronger, for the play
button). Always pair with the themed `shadowColor`:
`[Shadows.card, { shadowColor: shadow }]`.

**Do not** put a shadow on a solid-colour card or header — those are flat. Shadows
are for neutral white cards, icon buttons (`elevated`), and the play button.

## 7. Motion

- **Press feedback** — every tappable surface is built on `PressableScale`: a
  spring scale-down (`{ damping: 16, stiffness: 320, mass: 0.6 }`, `scaleTo`
  ≈ 0.96–0.97) plus a light haptic. Don't wrap pressables in your own animation;
  reuse this.
- **List entrances** — stagger rows with Reanimated
  `FadeInDown.delay(Math.min(index, N) * 45–55).springify().damping(18)`. Cap the
  index so long lists don't accumulate delay.
- **Reduced motion** — gate entrance animations behind `useReducedMotion()` from
  `react-native-reanimated` (pass `undefined` as `entering` when true). Keep
  functional timing (progress bars, skeletons).
- **Value animations** — `ProgressBar` and `Skeleton` use `withTiming`; the
  progress fill eases over 400ms.

---

## 8. Components

All in `components/ui/`. Key props only — see each file for the full API.

| Component | Purpose | Key props |
| --- | --- | --- |
| `ThemedText` | Themed text with the type scale | `type`, `lightColor`/`darkColor` |
| `ThemedView` | Themed background container | `lightColor`/`darkColor` |
| `Icon` | Semantic icon by name (Tabler-backed) | `name`, `size`, `color`, `strokeWidth` |
| `PressableScale` | The spring + haptic press primitive | `scaleTo`, `haptic` |
| `Button` | Primary action button | `variant`, `size`, `loading`, `icon`, `fullWidth` |
| `Card` | Rounded neutral surface (optionally pressable) | `onPress`, `background`, `elevated` |
| `CourseCard` | Vibrant subject/chapter card | `accent`, `variant` (`solid`\|`soft`), `icon`, `title`, `category`, `meta` |
| `HeroCard` | Full-width solid welcome banner | `title`, `subtitle`, `cta`, `onPress`, `icon`, `background` |
| `Badge` | Pill label | `label`, `icon`, `color`, `background` |
| `SearchBar` | Pill search input | standard `TextInput` props |
| `SectionHeader` | Section title + optional action | `title`, `actionLabel`, `onAction`, `icon` |
| `Avatar` | Image or initials + optional status dot | `name`, `uri`, `size`, `online` |
| `IconButton` | Rounded-square icon button | `name`, `background`, `color`, `elevated`, `size` |
| `PlayButton` | Circular play button with optional ring | `ring`, `size`, `color`, `background` |
| `ProgressBar` | Animated thin progress bar | `progress` (0–1), `color`, `trackColor`, `height` |
| `Skeleton` | Pulsing loading placeholder | `width`, `height`, `radius` |
| `EmptyState` | Icon chip + title + hint | `icon`, `title`, `hint` |
| `ErrorView` | Full error state with retry | `message`, `onRetry` |
| `Loading` | Centred spinner with label | `label` |
| `Screen` | Standard scaffold (scroll / centred + safe area) | `centered`, `edgeTop`, `onRefresh`, `refreshing` |
| `Input` | Labelled form field (auth) | see source |

### `Button` variants

`primary` (tint), `secondary` (surface + tint text), `outline`, `ghost`,
`danger`, `light` (white on colour), `social`. Sizes: `sm` 42 · `md` 52 · `lg` 56.

### `CourseCard` — the `solid` vs `soft` rule

- `solid` (Learn grid): flat accent fill, **no shadow**, white chip / pill / arrow
  with the accent (or navy, for yellow) punched through.
- `soft` (inner list rows): pale `accentSurface` tint with the `solid` accent as
  the icon colour, on an elevated neutral card.

---

## 9. Screen patterns

### Learn grid (`app/(tabs)/index.tsx`)

Greeting + avatar → `SearchBar` → `HeroCard` → `SectionHeader` + standard pill →
2-column grid of **solid** `CourseCard`s coloured by `accentFor(subject.id)`.
Entrances stagger and respect reduced motion.

### Immersive detail header (`app/topic/[id].tsx`)

A per-topic **solid-colour header** on a **white page**, with a white content
sheet whose rounded top corners lift over the header.

- Header background is `accentFor(topic.id).solid` — multicoloured across topics,
  matching the tapped card. Foreground is `accent.onSolid`; white chrome (back /
  share buttons, "Topic" badge) uses the `onWhite` punch rule; `StatusBar` style
  flips to `dark` for light accents (yellow).
- **Corner-overlap rule (important).** The white sheet overlaps the header
  upward by **more than the corner radius** (`marginTop: -Spacing.xxl` = −32 vs
  `Radius.xxl` = 28) and the header adds matching bottom padding
  (`Spacing.xxl + Spacing.lg`). If the overlap is smaller than the radius, the
  bottom of each rounded corner falls past the header and **cuts to white** — a
  bug that must be avoided.

### List rows (`app/chapter/[id].tsx`)

`Screen` → `SectionHeader` (`Topics · N`) → pressable `Card` rows: `soft` accent
icon chip + title + meta + chevron. Topics = blue (`Accents[1]`), tests = purple
(`Accents[3]`), practices = yellow (`Accents[2]`).

### States

`Loading` (fetching), `ErrorView` (with retry), `EmptyState` (no content),
`Skeleton` (inline placeholders in the Learn grid).

---

## 10. Do / Don't

| Do | Don't |
| --- | --- |
| Fill coloured cards with one solid palette colour | Use gradients or translucent fills |
| Drive foreground from `accent.onSolid` | Hard-code white text on an accent (breaks yellow) |
| Keep solid cards/headers flat | Add shadows to vibrant surfaces |
| Reuse `PressableScale` for press feedback | Hand-roll per-component press animations |
| Pick accents with `accentFor(id)` | Scatter random hex values in screens |
| Overlap immersive sheets by > the corner radius | Let rounded corners cut to white |
| Gate entrances behind `useReducedMotion()` | Animate on every render regardless of motion prefs |
