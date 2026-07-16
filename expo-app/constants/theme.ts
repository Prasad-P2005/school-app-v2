/**
 * Design tokens for the app: colors (light/dark), spacing, radii, type scale,
 * fonts, shadows and a colourful accent palette.
 * Consumed by the ui primitives so visuals stay consistent across screens.
 */

import type { TextStyle, ViewStyle } from 'react-native';

/**
 * Brand accent. The vibrant blue from the app's four-colour play palette
 * (red / blue / yellow / purple), used as the primary action colour. It reads
 * well on both light and dark backgrounds; white foreground has sufficient
 * contrast on this hue in both themes.
 */
const brand = '#2493f5';
const brandLight = '#2493f5';
const brandDark = '#54a8ff';

/** Deep indigo used for the immersive detail screens (navy in both themes). */
const navy = '#1b2a6b';

const tintColorLight = brandLight;
const tintColorDark = brandDark;

export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
    // Semantic
    success: '#16a34a',
    danger: '#dc2626',
    warning: '#d97706',
    border: '#687076',
    muted: '#687076',
    card: '#ffffff',
    /** Muted surface for search fields, chips and inset panels. */
    surface: '#f1f3f6',
    /** Immersive deep-indigo background (navy detail screens). */
    navy,
    /** Foreground to place on the navy surface. */
    onNavy: '#ffffff',
    link: brandLight,
    /** Foreground color to place on top of the `tint` brand color. */
    onTint: '#ffffff',
    /** Shadow colour for elevated surfaces. */
    shadow: '#101828',
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
    // Semantic
    success: '#22c55e',
    danger: '#f87171',
    warning: '#fbbf24',
    border: '#9BA1A6',
    muted: '#9BA1A6',
    card: '#1c1f21',
    surface: '#26292e',
    navy,
    onNavy: '#ffffff',
    link: brandDark,
    /** Foreground color to place on top of the `tint` brand color. */
    onTint: '#0b1220',
    shadow: '#000000',
  },
};

export type ColorName = keyof typeof Colors.light;
export type ColorScheme = keyof typeof Colors;

/** 4-based spacing scale. */
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

/** Corner radii. `pill` fully rounds height-bounded elements. */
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
  small: 13,
  body: 16,
  subtitle: 20,
  display: 28,
  title: 32,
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
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
} as const;

/** Minimum accessible touch-target size (pt). */
export const MIN_TOUCH_TARGET = 44;

export const Brand = brand;

/** Soft, layered shadows for elevated surfaces (iOS shadow + Android elevation). */
export const Shadows = {
  card: {
    shadowColor: '#101828',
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

export const Accents: Accent[] = [
  { solid: '#f04b4c', soft: '#fde9e9', softDark: '#3a1e1f', onSolid: '#ffffff' }, // red
  { solid: '#2493f5', soft: '#e5f1fe', softDark: '#122740', onSolid: '#ffffff' }, // blue
  { solid: '#f6c218', soft: '#fdf3d1', softDark: '#3a3212', onSolid: '#1b2a6b' }, // yellow
  { solid: '#7a56c1', soft: '#efe9fa', softDark: '#221b39', onSolid: '#ffffff' }, // purple
  { solid: '#67bd6a', soft: '#e6f4e7', softDark: '#16301a', onSolid: '#ffffff' }, // green
  { solid: '#f2994a', soft: '#fdeee0', softDark: '#3a2a17', onSolid: '#ffffff' }, // orange
];

/** Stable hash so a given id always maps to the same accent. */
function hashId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) {
    h = (h * 31 + id.charCodeAt(i)) >>> 0;
  }
  return h;
}

/** Deterministically pick an accent for an entity id (subject, chapter, …). */
export function accentFor(id: string | number): Accent {
  const key = String(id);
  return Accents[hashId(key) % Accents.length];
}

/** Resolve the theme-appropriate soft surface for an accent. */
export function accentSurface(accent: Accent, scheme: ColorScheme): string {
  return scheme === 'dark' ? accent.softDark : accent.soft;
}

/** Text style helper: font family for a given weight token. */
export function fontFor(weight: keyof typeof Fonts = 'regular'): Pick<TextStyle, 'fontFamily'> {
  return { fontFamily: Fonts[weight] };
}
