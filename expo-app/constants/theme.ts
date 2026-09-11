/**
 * Design tokens for the app: colors (light/dark), spacing, radii, type scale,
 * fonts, shadows and a colourful accent palette.
 * Consumed by the ui primitives so visuals stay consistent across screens.
 *
 * Every value in the `light` scheme below is sampled directly from the Figma
 * mockups (`Android Medium 29–39`). See `docs/DESIGN_SYSTEM.md` for the spec
 * and the measurements behind the sizing tokens.
 */

import type { TextStyle, ViewStyle } from 'react-native';

/**
 * Brand accent. The deep plum purple from the mockups, used for headings, the
 * primary action and the active step. White foreground clears 12:1 on it, so
 * it is safe for button labels; dark mode uses a light tint of the same hue
 * so it stays legible on dark surfaces.
 */
const brand = '#491b6d';
const brandLight = '#491b6d';
const brandDark = '#c9a7e6';

/** Tint of the brand used for the *inactive* step pill. */
const brandMuted = '#c8bbd3';

/** Deep navy of the celebration / "Welcome Aboard" screen. */
const navy = '#142851';

/**
 * The intro carousel's fixed brand surface, sampled off `Android Medium 24/40`.
 * The screen is a full-bleed vertical gradient from a warm mauve at the top to
 * the brand plum at the bottom, and it looks identical in both schemes — like
 * `navy`, it is an immersive branded surface, not a themed one.
 */
const intro = {
  /** Top of the gradient (flat for the first ~13% of the height). */
  introTop: '#c993a3',
  /** Bottom of the gradient — the brand plum itself. */
  introBottom: brand,
  /** Yellow headline sitting on the gradient. */
  introTitle: '#e5ec1f',
  /** Violet fill of the circular "next" button. */
  introAccent: '#8b00ff',
  /** Foreground (body copy, dots) on the gradient. */
  onIntro: '#ffffff',
} as const;

const tintColorLight = brandLight;
const tintColorDark = brandDark;

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    tint: tintColorLight,
    icon: '#7b809a',
    tabIconDefault: '#7b809a',
    tabIconSelected: tintColorLight,
    // Semantic
    success: '#16a34a',
    danger: '#ff4141',
    warning: '#d97706',
    border: '#e2e8f0',
    muted: '#7b809a',
    card: '#ffffff',
    /** Muted surface for search fields, social buttons and inset panels. */
    surface: '#f4f7fa',
    /** Immersive deep-navy background (celebration screen). */
    navy,
    /** Foreground to place on the navy surface. */
    onNavy: '#ffffff',
    link: brandLight,
    /** Foreground color to place on top of the `tint` brand color. */
    onTint: '#ffffff',
    /** Shadow colour for elevated surfaces. */
    shadow: '#491b6d',

    // — Form-field roles (the dominant pattern in this design) —
    /** Fill of a text field / select. White, not a grey surface. */
    field: '#ffffff',
    /** 1px hairline around a resting field. */
    fieldBorder: '#e2e8f0',
    /** Placeholder + helper text inside and under fields. */
    placeholder: '#7b809a',
    /** Field label sitting above the control. */
    label: '#000000',
    /** Inactive pill in the step indicator. */
    stepInactive: brandMuted,
    /** Pale red wash behind the alert-dialog icon. */
    dangerSoft: '#fef6f4',
    /** Warm cream backing the onboarding hero illustration. */
    heroWash: '#fff3e8',

    // — App-shell surfaces (home) —
    /** Pale lavender fill of the search field. */
    searchField: '#f4e6ff',
    /** Continue-learning card: mint wash and its hairline. */
    mint: '#ecf9f1',
    mintEdge: '#cfe8db',
    /** Subjects-credits card: cream wash and its hairline. */
    cream: '#fcfff3',
    creamEdge: '#e8eed3',
    /** Teal banner behind the "magical adventure" hero, top and bottom. */
    banner: '#b1d4d1',
    bannerAlt: '#c8e6e3',

    // — Topic activities —
    // Matched by eye from the supplied activity mockup rather than sampled: the
    // reference was pasted into chat, not saved, so these are the one set of
    // colours here without a pixel measurement behind them. Re-sample if the
    // mockup file turns up.
    /** Pink of the "Let's do the actions!" heading and each row's action line. */
    activityAccent: '#e8437e',
    /** Pale blue-lavender wash behind the "What we will learn" card. */
    learnWash: '#eef1ff',
    learnEdge: '#dde3fb',

    // — Learning surfaces (chapter path) — see DESIGN_SYSTEM.md §6.17.
    /** Gold of the star badge on a completed path node. The Bee accent exactly —
     *  two yellows a shade apart would be a token this design forbids (§9). */
    star: '#ffc800',
    ...intro,
  },
  dark: {
    text: '#f1ecf5',
    background: '#15111a',
    tint: tintColorDark,
    icon: '#a79bb3',
    tabIconDefault: '#a79bb3',
    tabIconSelected: tintColorDark,
    // Semantic
    success: '#22c55e',
    danger: '#ff7b7b',
    warning: '#fbbf24',
    border: '#3a3145',
    muted: '#a79bb3',
    card: '#1e1826',
    surface: '#251d2e',
    navy,
    onNavy: '#ffffff',
    link: brandDark,
    /** Foreground color to place on top of the `tint` brand color. */
    onTint: '#2a0f42',
    shadow: '#000000',

    field: '#1e1826',
    fieldBorder: '#3a3145',
    placeholder: '#a79bb3',
    label: '#f1ecf5',
    stepInactive: '#4a3d57',
    dangerSoft: '#2e1a1c',
    heroWash: '#241a2e',

    // — App-shell surfaces (home) — deep equivalents of the light washes.
    searchField: '#2a2233',
    mint: '#16241d',
    mintEdge: '#274036',
    cream: '#22231a',
    creamEdge: '#3a3c2b',
    banner: '#1b2b2a',
    bannerAlt: '#233735',

    // — Topic activities — lifted for contrast on the dark surfaces.
    activityAccent: '#ff8fb8',
    learnWash: '#1e1e2f',
    learnEdge: '#33334a',

    // — Learning surfaces — unchanged: the Bee gold already carries on a dark
    // surface, and a star that shifts hue between schemes reads as a bug.
    star: '#ffc800',
    ...intro,
  },
};

export type ColorName = keyof typeof Colors.light;
export type ColorScheme = keyof typeof Colors;

/**
 * 4-based spacing scale. `screen` is the horizontal page gutter measured off
 * the mockups (fields start 20pt from the frame edge on a 360pt frame).
 */
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  /** Horizontal page gutter. */
  screen: 20,
} as const;

/**
 * Corner radii. This design is squarer than the previous one: fields and
 * buttons use `sm` (8), not a pill. `pill` fully rounds height-bounded
 * elements and is reserved for chips and the step indicator.
 */
export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  pill: 999,
} as const;

/** Type scale. */
export const FontSizes = {
  caption: 12,
  small: 14,
  body: 15,
  subtitle: 18,
  display: 22,
  title: 26,
} as const;

export const FontWeights = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

/**
 * Poppins family names, loaded via `@expo-google-fonts/poppins` in the root
 * layout. Custom fonts on Android need the exact family per weight, so text
 * primitives set `fontFamily` from here rather than `fontWeight`.
 */
export const Fonts = {
  regular: 'Poppins_400Regular',
  /** Real italic face — `fontStyle: 'italic'` on a non-italic Poppins is
   *  synthesised on iOS and ignored on Android. */
  italic: 'Poppins_400Regular_Italic',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
} as const;

/** Minimum accessible touch-target size (pt). */
export const MIN_TOUCH_TARGET = 44;

/**
 * Control geometry.
 *
 * The mockups draw fields at ~31pt and the primary button at 44pt on a 360pt
 * frame. 31pt is below the 44pt accessible touch-target floor, so `field` is
 * scaled up to 48 and `button` to 52 to keep the same visual ordering (button
 * reads heavier than a field) while both clear the minimum. Everything else —
 * border width, radius, gutters, label treatment — is 1:1 with the mockup.
 */
export const Sizes = {
  /** Height of a text field, select or date field. */
  field: 48,
  /** Height of the primary call-to-action. */
  button: 52,
  /** Hairline around a resting field. */
  fieldBorder: 1,
  /** Border of a focused field (thickens rather than shifting layout). */
  fieldBorderFocus: 1.5,
  /** A single OTP entry box. */
  otpBox: 52,
  /** Step-indicator pill. */
  stepPill: { width: 28, height: 5 },

  // — Learning-path node geometry (DESIGN_SYSTEM.md §6.17) —
  // No mockup exists for this screen, so these are chosen rather than sampled:
  // 72 is the smallest circle that still carries a 30pt emoji with margin, and
  // the next node steps up to 88 so "where am I" reads from across the room.
  // Both clear MIN_TOUCH_TARGET without hit-slop.
  /** A done or later node. */
  pathNode: 72,
  /** The one node the child should open next. */
  pathNodeNext: 88,
  /** Depth of the solid lip a node sinks onto when pressed. */
  pathNodeLip: 4,
  /** Width of the line joining the nodes. */
  pathLine: 4,

  // — Interactive lesson steps (DESIGN_SYSTEM.md §6.18) —
  // The client's mockup is a 1024×1536 poster of fifteen phone frames, so one
  // frame is ~180px wide — about 0.46px per point. Spacing measured off it would
  // be sub-pixel noise, so like §6.17 these are chosen, not sampled.
  /** A thing the child touches. Comfortably above the 44 floor for small hands. */
  tapObject: 88,
  /** The same object where a row holds more than four of them. Still above 44. */
  tapObjectSmall: 64,
} as const;

export const Brand = brand;

/**
 * Soft, layered shadows for elevated surfaces (iOS shadow + Android elevation).
 * This design is largely flat — fields and buttons carry no shadow; `card` is
 * for genuinely raised surfaces and `floating` for dialogs.
 */
export const Shadows = {
  card: {
    shadowColor: '#491b6d',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  } as ViewStyle,
  floating: {
    shadowColor: '#101828',
    shadowOpacity: 0.14,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  } as ViewStyle,
} as const;

/**
 * The six-colour play palette. Every subject/chapter/course card is filled
 * with one of these vivid, solid colours for a bold, playful education feel.
 * `solid` is the vivid fill, `onSolid` the text placed on it (dark navy on the
 * light yellow, white on the rest), `soft`/`softDark` the pale tinted surfaces
 * used by the `soft` card variant on inner screens.
 */
export interface Accent {
  soft: string;
  softDark: string;
  solid: string;
  onSolid: string;
}

// The six `solid` values are supplied brand colours, given here under their own
// names. They are the one set of accents that is neither sampled from a mockup
// nor invented — do not "correct" them toward the plum brand. `soft`/`softDark`
// are tints and shades derived from each `solid`.
//
// `onSolid` is white except on Bee and Beetle, which are light enough that white
// on them fails to read; those take the dark plum used by `onTint` in dark mode.
export const Accents: Accent[] = [
  { solid: '#1cb0f6', soft: '#e4f4fe', softDark: '#0d2a3a', onSolid: '#ffffff' }, // Macaw
  { solid: '#ff4b4b', soft: '#ffe9e9', softDark: '#3a1a1a', onSolid: '#ffffff' }, // Cardinal
  { solid: '#ffc800', soft: '#fff6d6', softDark: '#3a3212', onSolid: '#2a0f42' }, // Bee
  { solid: '#ff9600', soft: '#ffeed9', softDark: '#3a2a12', onSolid: '#ffffff' }, // Fox
  { solid: '#ce82ff', soft: '#f6ebff', softDark: '#2b1b3a', onSolid: '#2a0f42' }, // Beetle
  { solid: '#2b70c9', soft: '#e3eefb', softDark: '#12233a', onSolid: '#ffffff' }, // Humpback
];

/** Stable hash so a given id always maps to the same accent. */
function hashId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) {
    h = (h * 31 + id.charCodeAt(i)) >>> 0;
  }
  return h;
}

/**
 * Deterministically pick an accent for an entity id (subject, chapter, …).
 *
 * Use this only where there is no position to cycle on. A hash spreads ids
 * evenly over the palette in aggregate, but says nothing about *neighbours* —
 * with six colours, two units side by side collide about one time in six, and
 * a list of 28 visibly repeats. Anything that renders as an ordered list should
 * use `accentAt` instead.
 */
export function accentFor(id: string | number): Accent {
  const key = String(id);
  return Accents[hashId(key) % Accents.length];
}

/**
 * Pick an accent by position, cycling the palette in order.
 *
 * This is what an ordered list wants: consecutive items never share a colour,
 * and all six get used evenly. Key it on something stable and shared — a
 * chapter's `order`, not its index in whichever list is on screen — so the
 * colour a unit wears on the subject screen is the colour its path wears
 * inside. Position is 0-based, so pass `order - 1`.
 */
export function accentAt(position: number): Accent {
  const wrapped = ((Math.trunc(position) % Accents.length) + Accents.length) % Accents.length;
  return Accents[wrapped];
}

/** Resolve the theme-appropriate soft surface for an accent. */
export function accentSurface(accent: Accent, scheme: ColorScheme): string {
  return scheme === 'dark' ? accent.softDark : accent.soft;
}

/** Text style helper: font family for a given weight token. */
export function fontFor(weight: keyof typeof Fonts = 'regular'): Pick<TextStyle, 'fontFamily'> {
  return { fontFamily: Fonts[weight] };
}
