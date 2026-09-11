# Design System

Extracted pixel-by-pixel from the Figma mockups `Android Medium 29–39.png` (360pt-wide
frames). Every value in `Colors.light` and `Sizes` is sampled or measured off those
frames — nothing here is invented.

**Source of truth is `constants/theme.ts`.** This document explains the tokens; it does
not redefine them. If a value here and a value there disagree, the file wins and this
doc is stale.

| Frame | Screen |
|---|---|
| 24 | Intro carousel — slide 1 ("Visual Learning Made Simple") |
| 40 | Intro carousel — slide 2 ("Learn Better With Animations") |
| 29 | Parent Details (step 2 of sign-up) |
| 33 | Welcome Aboard (celebration, after OTP) |
| 195 / 197 | Home — returning student / first-time student |
| 196 | Subjects (View All) |
| 200 | Subject — units list |
| 201 / 202 | Topic — explanation / video |
| 30 | Create Account — student data entry (step 1) |
| 31 / 32 | OTP Verification — empty / filled |
| 35 | Log In |
| 36 / 37 | Log In with inline error |
| 39 | Error dialog over Log In |

---

## 1. Colour

All light-mode values are sampled directly from the mockups. Read them through
`useThemeColor` — never hardcode a hex in a screen or component.

| Token (`Colors.light.*`) | Hex | Role / where it appears |
|---|---|---|
| `tint` | `#491b6d` | Brand plum. Screen titles, primary button fill, active step pill, links, the "Log In" / "Sign Up" text links |
| `stepInactive` | `#c8bbd3` | Inactive step pill (muted brand) |
| `onTint` | `#ffffff` | Label placed on top of `tint` |
| `background` | `#ffffff` | 75–92% of every screen |
| `text` | `#000000` | Field labels (bold), screen subtitles |
| `label` | `#000000` | Field label above a control |
| `muted` / `placeholder` / `icon` | `#7b809a` | Field placeholders, "Didn't receive OTP code?", "Or continue with", "Already have an account?" |
| `fieldBorder` / `border` | `#e2e8f0` | 1px hairline on every text field, select and OTP box |
| `field` | `#ffffff` | Field fill — fields are **white**, not a grey surface |
| `surface` | `#f4f7fa` | Google / social sign-in button fill |
| `danger` | `#ff4141` | Inline validation text, alert-dialog glyph |
| `dangerSoft` | `#fef6f4` | Pale wash behind the alert-dialog icon |
| `heroWash` | `#fff3e8` | Cream wash for a hero band. Currently unpainted — the hero art ships with its own background (§6.8) |
| `navy` | `#142851` | Welcome Aboard background |
| `onNavy` | `#ffffff` | Foreground on `navy` |
| `link` | `#491b6d` | Text links (same hue as `tint`; separate token so links can diverge later) |
| `card` | `#ffffff` | Raised surfaces, dialogs |
| `shadow` | `#491b6d` | Shadow colour (light mode tints shadows plum) |
| `star` | `#ffc800` | Gold star badge on a finished node in the chapter path (§6.17). Deliberately the Bee accent exactly — identical in both schemes |
| `introTop` | `#c993a3` | Top of the intro-carousel gradient |
| `introBottom` | `#491b6d` | Bottom of the intro gradient — the brand plum itself |
| `introTitle` | `#e5ec1f` | Yellow headline on the intro gradient |
| `introAccent` | `#8b00ff` | Fill of the circular "next" button |
| `onIntro` | `#ffffff` | Body copy and page dots on the intro gradient |

Cloud layers on the celebration screen stack `#1d335a` → `#31508c` → `#4a78bf` bottom-up
over `navy`. These are illustration-local; they are not tokens and belong in that
component only.

### The accent palette

`Accents` in `constants/theme.ts` is a separate six-colour play palette, not part of the
sampled table above. A unit reads as one colour across every screen inside it.

**Pick by position, not by id.** There are two helpers and they are not interchangeable:

| Helper | Use for |
|---|---|
| `accentAt(position)` | Anything that renders as an ordered list — units, standards |
| `accentFor(id)` | Only where there is no position to cycle on |

`accentFor` hashes the id. That spreads colours evenly *in aggregate* but says nothing
about **neighbours**: with six colours, two adjacent units collide about one time in six.
Measured over the seeded 28 chapters, the hash produced 4 adjacent repeats and left the
list looking arbitrary; cycling by position produces 0 and uses all six evenly.

**Key the cycle on `chapter.order`, never on the list index.** The chapter screen knows
its `order` but has no idea where it sat in whichever list the child came from, so `order`
is the only key both screens can agree on — and agreement is the point: a unit must wear
the same colour on the subject list, on its path, and on every lesson inside it. Position
is 0-based, so pass `order - 1`.

| Name | `solid` | `onSolid` |
|---|---|---|
| Macaw | `#1cb0f6` | white |
| Cardinal | `#ff4b4b` | white |
| Bee | `#ffc800` | dark plum |
| Fox | `#ff9600` | white |
| Beetle | `#ce82ff` | dark plum |
| Humpback | `#2b70c9` | white |

These six are **supplied brand colours**, the one set here that is neither sampled from a
mockup nor invented. Do not "correct" them toward the plum brand. `soft` and `softDark`
are a tint and a shade derived from each `solid`, used by `accentSurface()`.

Bee and Beetle are light enough that white on them fails to read, so they take the dark
plum that `onTint` uses in dark mode. Any new accent must declare its own `onSolid` for
the same reason — never assume white.

**One sampling that does not have its own token:** the resting OTP box border measures
`#e1e1e1`, a hair off `fieldBorder` (`#e2e8f0`). Use `fieldBorder`. Do not add a token
for a difference no one can see.

---

## 2. Spacing

`Spacing` is a 4-based scale plus one measured value.

| Token | Value | Use |
|---|---|---|
| `xs` | 4 | Field → error text |
| `sm` | 8 | Label → control |
| `md` | 12 | Gap between the two columns of a two-up row |
| `lg` | 16 | Horizontal padding inside a field / button; icon inset |
| `xl` | 24 | Between field groups; subtitle → step indicator |
| `xxl` | 32 | Section breaks |
| `screen` | **20** | Horizontal page gutter — measured: fields span x=21→339 on a 360pt frame |

Content width on the reference frame is therefore **320pt** (360 − 2×20). Two-up rows
give each column **154pt** (320 − 12 gap, halved).

### Which gap to reach for

There are two gutters, because the mockups draw two. Forms inset 20; the signed-in app
insets 16. Everything else below is one scale, applied the same way on every screen — if
a value here doesn't fit, the answer is a different token, never a literal.

| Situation | Token |
|---|---|
| Page gutter — onboarding, auth, anything form-shaped | `screen` (20) |
| Page gutter — the signed-in app shell (home, subjects, subject, chapter, topic, analytics, profile) | `lg` (16) |
| Between sections of a screen | `xl` (24) |
| Between sibling cards in a list | `lg` (16) |
| Padding inside a card or panel | `lg` (16) |
| Between rows/columns inside one card | `md` (12) |
| Label → its control, glyph → its text | `sm` (8) |
| Control → its error line, tight pairs | `xs` (4) |
| Section break inside long content | `xxl` (32) |

A card whose rows carry their own dividers drops the panel's horizontal padding
(`<Panel flush>`) so the dividers reach the edges — but the panel's **heading keeps its
inset**, because a title flush against the border reads as a bug.

---

## 3. Radius

This design is squarer than what preceded it. Fields and buttons are `sm` (8) — **not**
pills.

| Token | Value | Use |
|---|---|---|
| `sm` | 8 | Text fields, selects, date fields, primary button, social button |
| `md` | 12 | OTP entry box |
| `lg` | 16 | Alert dialog card |
| `xl` | 20 | Large content cards |
| `xxl` | 28 | Top-left corner of the content sheet under a hero header |
| `pill` | 999 | Step-indicator pills, segmented choice chips — height-bounded elements only |

---

## 4. Typography

Poppins, loaded via `@expo-google-fonts/poppins` in the root layout. Android needs the
exact family name per weight, so text primitives set `fontFamily` from `Fonts` — **never
`fontWeight`**.

| `Fonts.*` | Family |
|---|---|
| `regular` | `Poppins_400Regular` |
| `medium` | `Poppins_500Medium` |
| `semibold` | `Poppins_600SemiBold` |
| `bold` | `Poppins_700Bold` |

| `FontSizes.*` | Value |
|---|---|
| `caption` | 12 |
| `small` | 14 |
| `body` | 15 |
| `subtitle` | 18 |
| `display` | 22 |
| `title` | 26 |

### Text roles as measured

| Role | Size token | Weight | Colour | Alignment |
|---|---|---|---|---|
| Screen title | `display` (22) | `bold` | `tint` | centred |
| Screen subtitle | `body` (15) | `regular` | `text` | centred, directly under the title |
| Field label | `small` (14) | `bold` | `label` | left, 8pt above its control |
| Field text / value | `body` (15) | `regular` | `text` | left |
| Placeholder | `body` (15) | `regular` | `placeholder` | left |
| Field error | `small` (14) | `regular` | `danger` | left, 4pt below the control |
| Form-level inline error | `caption` (12) | `regular` | `danger` | centred, under the subtitle |
| Primary button label | `body` (15) | `semibold` | `onTint` | centred |
| Helper / secondary ("Didn't receive OTP code?", "Or continue with") | `small` (14) | `regular` | `muted` | centred |
| Text link ("Sign Up", "Log In") | `small` (14) | `semibold` | `link` | inline |
| Dialog title | `body` (15) | `bold` | `text` | centred |
| Dialog body | `small` (14) | `regular` | `muted` | centred |

> **Naming trap:** the *screen subtitle* is 15pt and maps to `FontSizes.body`.
> `FontSizes.subtitle` is 18 and is **not** the screen subtitle. Don't wire them by name.

---

## 5. Control geometry and the sizing deviation

### Measured off the mockup (360pt frame)

| Element | Measurement |
|---|---|
| Page gutter | 20pt each side (fields x=21→339) |
| Field | border top y=222, bottom y=250 → **~31pt tall**, 1px border, radius ~8 |
| Primary button | y=726→770 → **44pt tall**, radius ~8, full width within the gutter |
| Field label | glyphs y=193→204 → ~14pt bold, sits 8pt above its control |
| Field → next field's label | 24pt |
| Step pill | 28 × 5, 2pt gap, centred, fully rounded |
| Screen title | ~22pt bold, `#491b6d`, centred |
| Screen subtitle | ~15pt regular, `#000000`, centred, directly under the title |
| OTP box | 5 boxes, square ~52pt, radius ~12, evenly spread across the gutter |

### What we ship — a deliberate, documented deviation

The mockup's 31pt field is **below the 44pt accessible touch-target floor**
(`MIN_TOUCH_TARGET`). Shipping it as drawn would produce a form that fails accessibility
review and is genuinely hard to tap. So the implementation scales the two interactive
heights up, and only those:

| Element | Mockup | Shipped (`Sizes.*`) | Why |
|---|---|---|---|
| Field / select / date | ~31 | **`field` = 48** | Clears the 44pt floor with room for the border |
| Primary button | 44 | **`button` = 52** | Scaled in step so the button still reads visually heavier than a field |
| OTP box | ~52 | `otpBox` = 52 | 1:1 — already clears the floor |
| Field border | 1 | `fieldBorder` = 1 | 1:1 |
| Focused field border | — | `fieldBorderFocus` = 1.5 | Thickens in place so focus never shifts layout |
| Step pill | 28×5 | `stepPill` = `{width:28, height:5}` | 1:1 |

**Everything else is 1:1 with the mockup** — border width, radii, gutters, label
treatment, vertical gaps, type sizes, colours. The height scale is the only departure,
it preserves the design's visual ordering, and it is not open for silent re-litigation:
if you need a shorter control, raise it as a design change, don't hardcode a height.

Related tokens: `MIN_TOUCH_TARGET` = 44 (any tappable element must meet this, padding
counts), `Shadows.card` (genuinely raised surfaces), `Shadows.floating` (dialogs).
Fields and buttons carry **no shadow** — this design is flat.

---

## 6. Component anatomy

### 6.1 Field (text input)

| Part | Spec |
|---|---|
| Label | `FontSizes.small` (14) `Fonts.bold`, `label` colour, `Spacing.sm` (8) above the control |
| Control | `Sizes.field` (48) tall, `field` fill, 1px `fieldBorder`, `Radius.sm` (8), `Spacing.lg` (16) horizontal padding |
| Value / placeholder | `FontSizes.body` (15) `Fonts.regular`; placeholder in `placeholder` colour |
| Error | `FontSizes.small` (14), `danger`, `Spacing.xs` (4) below the control |

States:

| State | Border |
|---|---|
| Resting | 1pt `fieldBorder` |
| Focused | `Sizes.fieldBorderFocus` (1.5pt) `tint` |
| Error | `danger` (keeps the resting 1pt width) |
| Disabled | resting border, 50% opacity |

### 6.2 Select / dropdown

Identical to Field, plus a `chevron-down` glyph inset `Spacing.lg` (16) from the right
edge in `placeholder` colour. Tapping opens a **bottom sheet** of options; the selected
row is `tint`. Never a native picker inline in the form.

### 6.3 Date field

Identical to Select but with a `calendar` glyph. Opens the **native** date picker.

### 6.4 Segmented choice (Boy / Girl)

A row of pill chips.

| Part | Spec |
|---|---|
| Chip | height 34, `Radius.pill`, `Spacing.lg` (16) horizontal padding |
| Selected | `tint` fill, `onTint` label |
| Unselected | transparent fill, 1px `fieldBorder`, `text` label |

Chips are shorter than 44pt: give each an invisible hit-slop so the tap target reaches
`MIN_TOUCH_TARGET`.

### 6.5 Primary button

| Property | Value |
|---|---|
| Height | `Sizes.button` (52) |
| Width | full width within the `Spacing.screen` gutter |
| Fill | `tint` |
| Label | `FontSizes.body` (15) `Fonts.semibold`, `onTint` |
| Radius | `Radius.sm` (8) |
| Loading | spinner replaces the label; height and width do not change |
| Disabled | 50% opacity, no colour swap |

### 6.6 Social button

Same geometry as the primary button. `surface` (`#f4f7fa`) fill, `text` label, brand
logo leading the label. No border.

### 6.7 Step indicator

N pills of `Sizes.stepPill` (28×5), 2pt gap, `Radius.pill`, centred as a group.
Active = `tint`, inactive = `stepInactive`. Sits `Spacing.xl` (24) below the subtitle.
The 2pt gap is below the spacing scale's floor — it is a literal, not a token.

### 6.8 Hero header

Full-bleed illustration spanning the frame width. **The content sheet's rounded corner
is part of the artwork** — the exported PNGs carry it as transparency (top-left on the
onboarding hero, top-right on the OTP hero), so the band is drawn straight onto the page
background with no clip, no radius and no `heroWash` behind it. A fill behind the image
would show through the cut-out and defeat it.

`ScreenHeader` sizes the band from the asset's intrinsic aspect ratio rather than a fixed
height: the corner is baked into the art, so cropping or stretching it distorts the sheet
edge. At 360pt wide the onboarding hero lands at ~198pt and the OTP hero at ~216pt.

### 6.9 Alert dialog

Centred card over a scrim.

| Part | Spec |
|---|---|
| Card | `card` fill, `Radius.lg` (16), `Shadows.floating` |
| Icon well | circular `dangerSoft` (`#fef6f4`) wash behind a `danger` alert glyph |
| Title | `FontSizes.body` (15) `Fonts.bold`, `text`, centred |
| Body | `FontSizes.small` (14) `Fonts.regular`, `muted`, centred |
| Action | full-width primary button |

### 6.10 Inline form error

`FontSizes.caption` (12), `danger`, centred, directly under the screen subtitle. Used on
Log In (frames 36/37) for credential failures — i.e. errors that belong to the form, not
to one field. Per-field problems use the Field error slot instead.

### 6.11 OTP entry

Square boxes of `Radius.md` (12), 1px `fieldBorder` at rest, `Spacing.sm` (8) apart
across the content width. A filled box shows `FontSizes.display`-scale digits in `text`;
the box holding the caret borders `tint` at `Sizes.fieldBorderFocus`.

**The mockup draws five 52pt boxes; we ship six.** The backend issues a six-digit code,
so `components/ui/otp-input.tsx` takes the length as a prop and lets the boxes flex —
six across a 320pt gutter land at ~47pt each, with `Sizes.otpBox` (52) capping the
height so a wide screen can't inflate them. Change the box count only by changing the
code length; don't hardcode five.

One hidden `TextInput` sits behind the whole row rather than one input per box, so
paste, backspace and SMS autofill keep working.

### 6.12 Celebration screen (frame 33)

Shown once, after OTP verification, before the dashboard. Like the intro, it is an
immersive branded surface: `navy` background, `onNavy` copy, identical in both schemes.

| Part | Spec |
|---|---|
| Background | `navy` (`#142851`) |
| Sky | `celebration-sky.svg` (fireworks, stars, confetti) pinned to the top, width of the frame |
| Haze | `celebration-haze.png` at 10% opacity — the faint cloud arcs behind everything |
| Cloud banks | `celebration-clouds-blue.svg` then `celebration-cloud-white.svg`, both anchored to the bottom edge |
| Mascot | `MascotRobot` centred in the band between the sky and the copy — canvas `min(width, band × 496/368, 420)` |
| Title | `FontSizes.display` (22) `Fonts.bold`, `onNavy`, centred |
| Body | `FontSizes.body` (15) `Fonts.regular`, `onNavy`, centred, 230pt column |
| CTA | Full-width `Button variant="light"` sitting `147/360 × width` above the bottom edge, so it always clears the width-scaled clouds |

**Motion.** The sky fades and scales in; both cloud banks rise from below the edge,
staggered; then everything loops — the banks pan in opposite directions (32s and 24s),
the haze drifts slower still (38s), and the sky bobs a few pixels (6s). The parallax is
the point: the layers must never share a speed or direction, or the panorama reads as one
sliding picture. Copy and CTA arrive at 700–960ms, after the scene has settled.

Each cloud layer is drawn wider than the screen (`BLUE_OVERSCAN` 1.2×, `WHITE_OVERSCAN`
1.95×) and pans only within that overhang, so no edge is ever exposed. Motion is
imperative (shared values + `withTiming`) per `AGENTS.md`, and "reduce motion" parks
every layer mid-travel with no loops.

**Mascot.** `components/celebration/mascot-robot.tsx`. Two files, measured off the
source: `mascot-robot.webp` is an animated WebP — 66 frames at 40ms, 496×368, **2640ms**,
header declaring an *infinite* loop count; `mascot-robot-idle.png` is that animation's
**final frame** (verified pixel-wise, mean abs diff 4.8/1020). The component plays one
pass timed at `PLAY_MS = 2640` from `onLoad` — not from mount, which would clip the tail
while the asset was still decoding — then unmounts the animated layer as the still turns
visible in the same commit. The still is mounted invisible from the start so it is
already decoded at the hand-off; because it *is* the last frame, the stop reads as a
freeze on the pose rather than a swap. Retiming either file means re-measuring `PLAY_MS`.

**The bundled WebP is a trimmed cut of the supplied art, and that trim is the point.**
The delivered file (`robot-transparent.webp`, 77 frames / 3680ms) opened on 11 frames
(440ms) of the robot already standing in its *final* pose, then the frame that erases it
held for 640ms, and only then the real animation — the robot flying in, landing in a puff
of dust, and settling with the pencil. On screen that read as a bug: the robot sat there
for a second, vanished, then arrived.

The cut drops frames 0–10 and shortens the eraser frame (11) from 640ms to 40ms, so
playback opens on a clear canvas and goes straight into the flight in. It is **container
surgery, not a re-encode** — the original `ANMF` bitstreams are copied byte-for-byte into
a rebuilt RIFF, so there is no generational quality loss (a PIL re-encode was tried first
and drifted badly: frame diffs of ~570/1020 against the source, and a mangled disposal
chain). The file got *smaller*, 464KB → 389KB, and the last frame still matches the idle
PNG at 4.8/1020.

Read the frame table off any replacement art before shipping it — `ANMF` durations, rects
and flags, not just the total — and re-cut the same way. A static or blank head is
invisible in a file listing and reads as a bug in the app.

The robot fills only the middle ~45% of its canvas; the transparent margin is the room
the animation swings through, so the canvas is laid out whole and never cropped to the
silhouette. Its band opts out of the screen gutter (`marginHorizontal: -Spacing.xxl`) and
is measured with `onLayout`, because on a short screen the band — not the width — is what
bounds the canvas. Decorative like the rest of the artwork: `pointerEvents="none"`, no
accessibility label. "Reduce motion" renders the still alone.

**The screen is also a destination.** Profile → Manage → *Replay the welcome* pushes it
with `?replay=1`, which swaps the CTA to `Done` and pops back instead of
`router.replace('/(tabs)')` — the same replay contract as the intro (§6.13). The
onboarding gate is unaffected: it only redirects users whose onboarding is *incomplete*.

**SVG pipeline.** `.svg` files import as React components via
`react-native-svg-transformer` (see `metro.config.js` and `types/svg.d.ts`). The clouds
must stay vector — they scale and pan, and a raster bank softens visibly. Metro caches
transformer config: restart with `--clear` after touching `metro.config.js`.

### 6.13 Intro carousel (frames 24 / 40)

The pre-auth intro is an immersive branded surface, not a themed one — it looks
identical in light and dark, like the navy celebration screen.

| Part | Spec |
|---|---|
| Background | Full-bleed vertical gradient: `introTop` held flat to 13% of the height, then a ramp to `introBottom` at 95% |
| Illustration | Transparent PNG, `contain`, full content width, occupying the top ~55% |
| Headline | `FontSizes.display` (22) `Fonts.bold`, `introTitle`, centred, line breaks authored in the copy |
| Body | `FontSizes.body` (15) `Fonts.regular`, `onIntro`, centred, 24 line-height |
| Copy column | 280pt wide, centred — narrower than the gutter so the copy wraps as drawn |
| Gutter | `Spacing.xxl` (32) for copy and controls; wider than `Spacing.screen` so the illustration reads full-bleed by contrast |
| Page dots | Height 5, `Radius.pill`, 5pt gap, `onIntro`; active widens 8 → 24 and goes fully opaque, inactive sits at 0.32 |
| Next button | Circular `Sizes` — 40pt of `introAccent` with a white `arrow-right`; hit-slop takes the target past `MIN_TOUCH_TARGET` |
| Final CTA | Full-width `Button variant="light"` — white fill, brand-plum label |

The dots + arrow and the final CTA share one 52pt footer slot and cross-fade
against the scroll offset, so the swap tracks the drag instead of popping when
it ends.

### 6.14 App shell — home (frames 195 / 197)

The signed-in app opens on a plum band over a white page of cards.

| Part | Spec |
|---|---|
| Header band | `tint` fill with `home-header-bg.svg` pinned to its bottom (`xMidYMax slice` — the blobs live in the art's lower half). Avatar 48, "Hi {name}" `subtitle` (18) `bold` in `onTint`, tagline `caption` in `Fonts.italic`, bell 24 |
| Search | `SearchBar` — `searchField` pill, `MIN_TOUCH_TARGET` tall, inset to 258/360 of the frame as drawn |
| Continue card | `mint` fill, 1px `mintEdge`, `Radius.lg`; 132×96 thumbnail, subject • chapter in `muted`, topic in `success`, primary Continue button |
| Banner (no history) | `banner` → `bannerAlt` gradient, blob details, illustration bleeding off the right, three-line headline in `text` / `link` / `tint`, plum pill CTA |
| Credits strip | `cream` fill, 1px `creamEdge`; one 30×34 hexagon (`HexBadge`) per subject in the subject's accent, value zero-padded to two digits, English and local name under it |
| Subject tile | `SUBJECT_CARD_HEIGHT` (134), `Radius.lg`, pastel vertical wash, 64pt illustration, `small` `bold` English name, `caption` local name |
| Section header | `subtitle` (18) `bold` title with an underlined `View All` link in `link` |
| Tab bar | Flat `card` bar, 1px `border` top edge, icon 24 over a `caption` `semibold` label, active in `tint` with a 28×3 underline |

### 6.15 Subject flow (frames 200 / 201 / 202)

| Screen | Anatomy |
|---|---|
| Subject | `ScreenHeader` with the subject name in `text`, hero banner (`Radius.lg`), a units-count pill and an overall-progress meter on `searchField`, then the unit list |
| Unit card | `card` fill, 1px `border`, `Radius.lg`; 56pt numbered tile, "Unit N" chip, chapter title, contents line, chevron. Five pastel tones cycle by position (`unitTone`) |
| Unit (chapter) | `ScreenHeader` tinted by the unit's accent with the star badge trailing, then flush `Panel`s for Topics, Tests and Practice |
| Topic | Back, centred title in the chapter's accent, `UnitStar` on the right; Explanation / Watch video pills when a video exists |
| Explanation | The Markdown + LaTeX `RichContent` WebView, then the topic's images |
| Video | 16:9 poster with a `PlayButton`, title in `warning`, description, duration row |

**"Unit" is the design's word for what the API calls a chapter.** There is no level
between subject and chapter in the data, so a unit *is* a chapter — the card shows the
chapter's own title so the label never lies about what opens. The star badge takes the
chapter's `order`.

Two things the design asks for that the API can't answer yet: **per-unit progress** (only
subject-level coverage exists, so the unit rows show contents instead of a progress bar)
and **a video description** (the topic has no such field; the video tab uses a fixed
line). Both are backend gaps, not layout choices.

### 6.16 App shell — Analytics and Profile

Both wear the same shell as home: a `BrandHeader` plum band (same backdrop art) over a
white page of `Panel`s — flat `card` surfaces with a 1px `border` and no shadow, since
elevation is reserved for dialogs.

| Screen | Band | Body |
|---|---|---|
| Analytics | `compact` band: `subtitle` (18) title, `caption` subtitle, four 30×34 `HexBadge` summary counts on a translucent white fill | `dense` panels — `small` `bold` title, `caption` `muted` subtitle, `md` padding — one per chart |
| Profile | Title, avatar 64 with name and email, standard as a translucent pill that opens the picker | An Account panel of label/value rows and a Manage panel of tappable rows (36pt `surface` glyph tile, label, chevron) — edit student, edit parent, analytics, replay the intro, replay the welcome — then a full-width danger Sign out |

Chart colour comes from `components/ui/charts/palette.ts`, now a five-step plum ramp
(`BRAND_RAMP`, light → dark) ending on `Brand`, with `rampForPercent` / `rampForShare`
mapping values onto it. Darker always means more. The old cobalt ramp is gone.

**A number in a hexagon means the same thing everywhere** — credits on home, summary
counts on analytics. Don't reuse the shape for anything else.

**Charts sit inside a card, so they follow the card's scale, not their own.** The lead
figure is `display` (22) — it used to be a 48pt literal that dwarfed the chart under it —
labels are `small`, captions `caption`, bars 12pt, the trend chart 132pt tall and heatmap
cells 12pt. A chart that needs to shout is a sign the panel is carrying too much.

**Subject artwork, local-language names and palettes are not in the API** — `Subject`
carries only an id, a name and an order. `lib/subject-visuals.ts` maps them by lowercased
subject name; an unmapped subject gets a stable pastel and shows its initial rather than
borrowing another subject's illustration. Move this to the backend when subjects can
carry their own art.

**"Credits" has no field behind it either.** The strip currently shows topics opened per
subject, from the analytics `coverage`. It is the closest thing the API earns per
subject — swap the source in `app/(tabs)/index.tsx` once real credits exist.

**One scroller per screen still holds here (§7).** The mockup's subject row peeks a
fourth card, which would need a horizontal scroller inside the page scroller; the row
instead fits three across and `View All` opens the full grid (frame 196), which lays its
cards out with `.map` and a measured cell width rather than a `FlatList`.

### 6.17 Learning surfaces — the chapter path and lesson pages

The chapter screen and the topic screen are **play surfaces**: round, solid and
colourful, where the rest of the app is flat and square. This is the third scoped
exception to §5 and §9, after the celebration screen (§6.12) and the intro gradient
(§6.13). It is scoped as tightly as they are — forms, auth, onboarding, analytics and
profile do not change.

The reason is the audience. A Class 1 child is about six and is still learning to read.
The chapter screen used to carry three collapsible lists whose rows differed only by an
18pt line glyph, so reaching a lesson meant reading four words first. Colour, size and
picture do that work instead.

**No mockup exists for these two screens.** Every number below is chosen, not sampled;
`TEMP-UI-MIGRATION-WORKFLOW.md` §3 cannot apply where there is no frame to measure. These
are this document's own measurements — inherit them rather than re-deriving.

#### The path

One ordered trail replaces the three sections: topics by `order`, then practices, then
tests. **Nothing is ever locked.** A child repeats a favourite lesson, or follows whatever
the teacher is on today; a lock turns that into a dead end.

**The trail winds.** The nodes are not a rail down the left edge with the title beside
each; they step **centre → right → centre → left** and repeat, and a curve joins each pair.
A serpentine reads as a route to walk rather than a list to scan, which is the whole point
of a path for a child who cannot yet read the rows.

The offsets are **fractions of the track**, never pixel constants, so the shape survives a
320pt phone and a tablet alike. `trackWidth` is the window width (`useWindowDimensions`)
less this screen's two `Spacing.lg` gutters; the chapter screen computes it once and passes
it, with the node's index, into `PathNode`, which owns the pattern.

| Part | Spec |
|---|---|
| Serpentine | Offsets `[0, +0.22, 0, −0.22] × trackWidth`, cycling by index |
| Node | Circle, `Sizes.pathNode` (72), sitting on a solid lip `Sizes.pathNodeLip` (4) deep |
| Next node | `Sizes.pathNodeNext` (88), with a slow breathing ring — the screen's focal point |
| Press | The circle travels down onto its lip, then returns |
| Picture | Emoji — 📖 lesson, 🎬 lesson with a video, ✏️ practice, 🏆 test |
| Trail | An SVG cubic between consecutive node centres: `Sizes.pathLine` (4) wide, round caps, `Spacing.xxl × 2` (64) tall, control points 0.55 of that height straight above/below their own end so it leaves and arrives vertically |
| Trail colour | Chapter accent and **solid** where the node below is done; `border` and **dashed** (6 on, 10 off) where it is still ahead |
| Title | Centred **under** the node, `numberOfLines={2}`, width clamped to `0.44 × trackWidth` (cap 220) |

| State | Circle | Picture | State line |
|---|---|---|---|
| Done | Chapter accent, with a `success` tick and a `star` badge | Emoji | "done" |
| Next | Chapter accent, 88pt, breathing | Emoji | "Start here!" |
| Later | `surface` fill, 1pt dashed `border` | Emoji at 45% opacity | "later" |

Emoji rather than the `Icon` set, for the reason the topic activities already give
(`app/topic/[id].tsx`): a six-year-old reads the picture before the word, and a stroke
glyph carries neither colour nor character.

The offset and the clamp are one calculation, not two: a title is centred on its node, so
it may spend at most `2 × (0.5 − 0.22) = 0.56` of the track before it hits the edge. 0.44
keeps the margin and, with the two-line clamp, stops a long title from running under a
neighbouring node. **Raising the 0.22 offset means lowering the 0.44 clamp.**

Six implementation notes, each a deviation worth recording rather than re-litigating:

- **The trail is `react-native-svg`, not a column of dot views.** Once the nodes are offset
  the connector is a curve; one `<Path>` is exact where stepped dots only approximate it,
  and it costs one view per gap instead of a dozen. Solid vs dashed then carries the
  done/ahead distinction for free, so the path visibly fills in behind the child.
- **Each trail segment sits in normal flow between two node blocks** — it is not one
  absolutely-positioned overlay spanning the list. Only the two x offsets are needed to
  draw it, so nothing depends on measured row heights (which change with dynamic type) and
  nothing has to overflow its parent, which Android clips unpredictably.
- **A node is offset with `left` on a relative view, not a transform.** Yoga applies
  `left` during layout, so the touch target moves with the circle on both platforms.
- **The lip colour is derived, not a token.** An `Accent` carries `solid`, `onSolid` and
  two washes — there is no "one shade darker". `path-node.tsx` multiplies `accent.solid`
  toward black at 0.72. The alternative was a seventh field on all six accents, for a
  4pt sliver. `softDark` was tried and reads as a hard black rim at that size.
- **A dashed border on a circle falls back to solid on Android.** React Native does not
  dash a rounded border there. The `surface` fill still separates a later node from a
  done one, so the state stays legible; the dash is a bonus on iOS. (The trail's dash is
  an SVG `strokeDasharray` and does render on both.)
- **A later node has no lip, but still reserves its height and still sinks.** Otherwise
  sibling nodes sit on different baselines and the trail's ends visibly step.

The circle and the title under it are **one** button. Every node clears `MIN_TOUCH_TARGET`
without hit-slop, and its accessibility label names the item **and** its state — "Counting
to 5, lesson, done". The trail is hidden from the screen reader and takes no touches.

#### Pages

**A lesson is one straight run of pages.** In order: the video if the topic has one, then
the explanation a `##` section at a time, then **one action per page**, then done.

| Page | Holds | Footer button |
|---|---|---|
| Video | `TopicVideoPlayer`, title, duration | Next |
| Text | One `##` section in `RichContent`; images ride on the last text page | Next |
| Action | One activity: 112pt picture, instruction at `display` (22) | I did it! |
| Last of any kind | — | I finished! |

A `###` stays inside its page. An explanation with no `##` is one page, exactly as the
screen behaved before it was paced.

**The video is a page, not a tab.** It used to sit behind an "Explanation / Watch video"
pill pair, so reaching a clip cost two taps and a word to recognise. It is now simply the
first page.

**Actions are pages, not a checklist.** They were a list under the last page wrapped in a
"What we will learn" card, a counter, a second line per row and a done/current/waiting
dimming rule — four things to read before the child knew what to do. One action alone on
a page needs no explaining. Ticks still persist on the device via `lib/activity-progress.ts`.

The renderer does not change. `RichContent` still draws each text page, so §7's
one-scroller rule holds — a page is simply shorter than a whole explanation. Paging is
state, never a horizontal pager, which would nest a second scroller.

#### The footer

Every page shares one fixed footer: the page dots, then a row of
`[🔊] [Back?] [primary]`. It is a **flex sibling of the scroller, never an overlay**, so
the content is bounded above it and needs no compensating bottom padding. The same
pattern pins Submit on the test screen.

The speaker lives here rather than beside the text, so the one control a non-reading
child depends on is always in the same place and always reachable.

#### Read aloud

The footer's `SpeakButton` reads the current page — the section's Markdown, the action's
instruction, or the topic title on the video page. It speaks through `expo-speech` using
the device voice at `en-IN`, rate 0.85.

**Play and stop only.** `Speech.pause()` is iOS and web only, and a control that pauses on
one platform but stops on another is worse than one that stops everywhere.

**The button is 56, not `MIN_TOUCH_TARGET` (44), with 8 of hit-slop on top.** 44 is the
floor for an adult index finger. This is the one control a child who cannot yet read
depends on to reach the lesson at all, and it is pressed on every page, so it earns more
than the minimum. It carries a 2pt ring in the chapter accent so it reads as a button
beside the two filled ones, rather than a flat grey circle.

`lib/markdown-text.ts` holds both the page split and the Markdown-to-speech strip. They
sit outside `rich-content.tsx` because that component hands its Markdown to a WebView and
never holds the words as strings — and speech needs the words in JavaScript.

#### Motion

The node press, the breathing ring and every lesson animation are imperative shared
values, per `AGENTS.md`. `useReducedMotion()` parks all of them.

| Where | Motion |
|---|---|
| Page turn | `<Appear key={pageIndex}>` — remounting replays the slide-and-fade, so the lesson moves forward rather than swapping in place |
| Action picture | Springs in on a 120ms delay, so it arrives rather than being already there |
| Page dots | The active dot grows from an 8pt dot to a 24pt pill over 260ms |

**Action pictures hint at their verb, minimally.** A ~1.5s loop at deliberately low
amplitude: *jump / clap / skip* bounce 9pt, *turn / swing / nod* rotate 16°,
*point / look / write* nudge 7pt, *listen / say / sing* pulse 7%. The motion suggests the
verb; it is not there to entertain, and a large loop beside the instruction would compete
with it for the child's attention. **A finished step stops moving** — the tick is the
message, and a bouncing ✅ reads as "still to do".

### 6.18 Interactive lesson steps

Some topics carry a short run of interactive steps ahead of the explanation —
`LessonStepView` (`components/lesson/`), one step per page, dispatched by `LessonStep.kind`.
Like §6.17, this is a play surface for a six-year-old who is still learning to read, and
**no mockup exists to sample**: the client's supplied reference is a 1024×1536 poster of
fifteen phone frames, so one frame works out to ~180px wide — about 0.46px per point, which
is sub-pixel noise if measured. Every number below is chosen, not sampled, the same as
§6.17's path and pages.

Colours *were* sampled off that same poster — recorded here so nobody re-derives them — but
deliberately **not adopted**: the app keeps its plum design system and its six `Accents`
(§1, §6.17) rather than switching to the mockup's one-off purple.

| Sampled from the client's mockup | Value |
|---|---|
| Dominant purple (buttons, headings) | `#7942F3` |
| Next-arrow circle | `#5C49EC` |
| Practice choice tiles | `#653EC8`, `#FACC4F` |

**The step card** is the shape every kind draws into: `accentSurface(accent, scheme)` fill —
the chapter accent's theme-appropriate soft tint, exactly as §6.17's path already uses it —
`Radius.xl`, and `overflow: 'hidden'` so Android actually clips the rounded corners
(`AGENTS.md`). `LessonStepView` (`components/lesson/lesson-step.tsx`) owns the card and draws
the mode chip, the prompt and the hint above whichever of the four kind components fills the
rest.

**Four kinds, five modes.** `ModeChip` names the step's mode on every step — the client
called these five modes the identity of the app — derived from `kind` so no column has to
store one, plus 👁️ **See** appended whenever the step also carries a picture:

| `kind` | Mode | Screen |
|---|---|---|
| `intro` | 👂 Listen | The step's picture, breathing gently, speaking its prompt once |
| `tap` | 👆 Touch | A row of objects; each says its own name; resolves once all are touched |
| `sum` | 🧠 Understand | Two `tap`-style groups either side of a `+`, flying into a 🧺 once complete |
| `quiz` | 🎮 Practice | Graded on the device; a correct tap ends the step, a wrong one nudges and invites another try |

**The mode chip** is a pill: `surface` fill, `Radius.pill`, label at `caption` size. It is
decoration, not information the prompt above it doesn't already carry, so `mode-chip.tsx`
hides it from the screen reader (`accessibilityElementsHidden` +
`importantForAccessibility="no-hide-descendants"`) rather than have a screen reader announce
"Touch, See" before every step.

**The object is the interaction.** `TappableObject` is where all four screens' play
lives — the other three place it. `Sizes.tapObject` (88) is comfortably above the 44pt
touch floor for a small hand; a row of more than four steps down to `Sizes.tapObjectSmall`
(64), still above the floor, so a crowded row still fits a 320pt phone. An object grows to
1.12× and **stays grown** once touched, and sits at 45% opacity until then — that dimming
is the whole progress indicator, so nothing needs a counter a non-reading child would have
to read.

**A wrong quiz answer is never a red X.** The client asked for this twice: tapping the
wrong object nudges it ±8px and says "Let's try again!" in `muted`, never `danger`; the
object is never disabled and never coloured as wrong. Only a correct tap ends the step,
with a star, `success` praise and the authored answer line.

**The quiz celebration is an inline ⭐, not `components/celebration/`, on purpose.** The
original brief named the shared celebration scene for a correct tap; `quiz-step.tsx` draws
a plain star inline instead, and that is a deliberate deviation, not a miss. `components/celebration/`
is a whole-screen, one-time treatment for "you finished a topic" — pulling it into a `quiz`
step, which can recur several times in one lesson, inside a card that is only ever part of
the page, would be a full-screen takeover for what is meant to be a two-second inline reward.

**An intro never holds Next.** It has nothing to touch, so `onResolvedChange` fires `true`
on mount; it exists to be heard rather than read, so it speaks its own prompt once instead
of waiting for the child to find a speaker button.

**The Next gate.** `tap`, `sum` and `quiz` hold Next until the step reports itself resolved
via `onResolvedChange` — touched every object, found the right answer; `intro` never holds
it, for the reason above. A held Next is **dimmed, never hidden** — `Button`'s existing
`disabled` treatment (50% opacity) — because hiding it would jump the footer's layout the
moment the step resolves. **Back is never gated**: a child must always be able to leave a
step, resolved or not. `app/topic/[id].tsx` computes this as `waiting`, next to
`primaryLabel`, and resets it to `false` on every page turn so a resolved step's state can
never leak into the next one.

**The language toggle** (`components/lesson/language-toggle.tsx`) is two pills, EN /
मराठी, filled `accent.solid` when selected and `surface` otherwise, `MIN_TOUCH_TARGET` tall
with `Radius.pill`. It sits in the lesson footer as its own row, above
`[🔊] [Back?] [primary]`, and appears **only when the lesson has at least one step**
(`app/topic/[id].tsx`'s `hasSteps`) — a markdown-only topic has nothing bilingual to switch,
and a control with nothing to do is worse than no control. Selecting a language stops any
speech in progress first (`stopSpeaking()`), the same ordering `SpeakButton` already uses
when its own text changes, so a half-spoken sentence in the old language never talks over
the new one; the chosen language also decides which language `SpeakButton` reads the page in
and which language each step speaks its own prompt in (e.g. `IntroStep`).

**A topic with steps does not page its markdown explanation.** `app/topic/[id].tsx`'s
`pages` builder takes one of two shapes: no steps builds `video? → text… → action…` exactly
as it always has; one or more steps builds `video? → step… → action…`, and the explanation
column is skipped entirely rather than interleaved — the steps ARE the lesson for a child
who cannot read the column beside them. The `explanation` column itself is untouched in the
database and the admin app; it simply isn't paged to the student while that topic has steps.

**Motion** is imperative shared values per `AGENTS.md`, with `useReducedMotion` parking
every one of them:

| Where | Motion | Reduced motion |
|---|---|---|
| Intro picture | A 1.7s breathing loop, ±7% scale — the same "listen/say/sing" pulse §6.17 gives topic-page action pictures | Parked mid-travel (0.5), the same compromise `path-node.tsx`'s ring uses for a loop with no "end" |
| Object grow | Springs to 1.12× on touch | Jumps straight to 1.12× — there is an end state, so reduced motion reaches it rather than staying at rest |
| Quiz wrong answer | ±8px nudge, three 60ms beats | Skipped entirely — the object simply does not move |
| Sum completion | Each object drifts, lifts and shrinks into the basket, staggered 120ms apart | Jumps straight to the landed (gone) frame, per object |

A fifth step kind earns a new row in the mode table above, not a new section — the point of
that table is that a new kind cannot forget to name its mode.

---

## 7. Layout rules

- **One scroller per screen.** This codebase has a documented two-scrolls bug — never
  nest a `ScrollView`, `FlatList` or `WebView` inside another scrollable. If you need a
  list inside a scrolling screen, render plain views with `.map`. See `AGENTS.md`.
- **Vertical rhythm inside a form:** `Spacing.xl` (24) between field groups,
  `Spacing.sm` (8) label → control, `Spacing.xs` (4) control → error.
- **Primary CTA is pinned to the bottom of the content**, with generous space above it.
- **Two-up rows** (Gender + DOB, District + Taluka) split the content width with a
  `Spacing.md` (12) gap — 154pt per column on the reference frame.
- Horizontal gutter follows the two-gutter rule in §2 — `Spacing.screen` (20) on forms
  and auth, `Spacing.lg` (16) across the signed-in app shell. This line used to read
  "always 20", which contradicted §2 and cost one screen a wrong gutter. Nothing but a
  hero illustration or a full-bleed background goes edge-to-edge.

### Standard screen stack (top to bottom)

| Order | Element | Gap below |
|---|---|---|
| 1 | Hero header (optional) | — |
| 2 | Screen title | tight (subtitle sits directly under) |
| 3 | Screen subtitle | `Spacing.xl` (24) |
| 4 | Inline form error (only when present) | `Spacing.xl` (24) |
| 5 | Step indicator (multi-step flows) | `Spacing.xl` (24) |
| 6 | Field groups | `Spacing.xl` (24) between groups |
| 7 | Primary CTA | — |
| 8 | Social button / footer link row | — |

---

## 8. Dark mode

The mockups are **light-only**. `Colors.dark` is a hue-matched adaptation, not a
sampling — it was derived so the plum brand survives on dark surfaces.

| Token | Light | Dark | Note |
|---|---|---|---|
| `tint` | `#491b6d` | `#c9a7e6` | Light tint of the same hue; `#491b6d` on a dark background fails contrast |
| `onTint` | `#ffffff` | `#2a0f42` | Inverts — dark plum text on the light tint |
| `background` | `#ffffff` | `#15111a` | |
| `field` | `#ffffff` | `#1e1826` | Fields stop being white |
| `fieldBorder` | `#e2e8f0` | `#3a3145` | |
| `danger` | `#ff4141` | `#ff7b7b` | Lifted for legibility |
| `navy` | `#142851` | `#142851` | Unchanged — the celebration screen is dark by design in both schemes |
| `intro*` / `onIntro` | as sampled | identical | Unchanged — the intro gradient is a fixed brand surface in both schemes |

Consequences for screen code:

- **Read every colour through `useThemeColor`.** A hardcoded `#ffffff` or `#491b6d`
  silently breaks dark mode and is the single most common regression here.
- `onTint` flips from white to dark plum. Any component that assumes "text on the brand
  colour is white" is wrong in dark mode.
- `Shadows.card` uses a plum shadow colour in light mode; in dark mode `shadow` is
  `#000000`. Don't inline shadow colours either.

---

## 9. Do / Don't

**Do**

- Reference `Sizes.field` / `Sizes.button` for control heights.
- Use `Radius.sm` (8) for fields and buttons; `Radius.pill` only for chips and step pills.
- Keep fields **white** with a 1px `fieldBorder`.
- Put every tappable element at or above `MIN_TOUCH_TARGET` (44), using hit-slop where
  the visual is smaller.
- Set `fontFamily` from `Fonts` for weight.
- Give every rounded View that shows a background `overflow: 'hidden'` (Android).

**Don't**

- Don't hardcode hexes in screens or components — go through `useThemeColor`.
- Don't reintroduce pill-shaped buttons or grey `surface`-filled fields; `surface` is for
  social buttons and inset panels only.
- Don't use `fontWeight` with Poppins — Android renders the wrong face.
- Don't shrink a field back to the mockup's 31pt; see §5.
- Don't nest scrollables (§7).
- Don't add new colour tokens for values within a shade of an existing one.
- Don't drop shadows on fields or buttons — this design is flat.

---

## 10. Migration note

The previous system was **cobalt `#0140ED`** with **pill-shaped buttons** and **grey
`surface`-filled fields**. The current system is **plum `#491b6d`** with **8pt-radius
buttons** and **white bordered fields**.

Files still carrying hardcoded cobalt or off-token colours, pending follow-up:

| File | What's there | Action |
|---|---|---|
| `assets/images/icon.png`, `android-icon-*.png`, `favicon.png` | Stock Expo template art on a pale blue (`#E6F4FE`) — never branded at all | Export the plum squircle + white mark as a launcher icon and re-point `adaptiveIcon.backgroundColor` |
| `app/(tabs)/index.tsx` | `rgba` navy | Move to the `navy` token |

Done in this pass: `logo.tsx` and `splash-mark.tsx` both draw the squircle from `Brand`,
and `app.json`'s splash `backgroundColor` (light and dark) is the same plum, so the
native → JS splash hand-off has no colour flash. Per `AGENTS.md`, an Android build needs
`npx expo prebuild --clean --platform android` after that colour change.

Deleted in this pass, all superseded and unreferenced: `chip-select` (the relationship
picker moved to `Select`), `course-card` and `hero-card` (→ `SubjectCard`, `UnitCard`,
the home banner), `card` (→ `Panel`), `section-header`, `badge` and `icon-button` (their
jobs are inline in the new headers and panels).

**Parent Details carries one field the mockup doesn't draw: Parent email.** The
verification code is emailed, so the flow cannot reach the parent without it, and the
OTP screen's subtitle names an email address where the mockup shows a phone number. Both
go away together when OTP moves to SMS on the mobile number — not before.
