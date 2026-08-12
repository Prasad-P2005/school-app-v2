import type React from 'react';
import type { SvgProps } from 'react-native-svg';

import SubjectEnglish from '@/assets/images/subject-english.svg';
import SubjectEvs from '@/assets/images/subject-evs.svg';
import SubjectMath from '@/assets/images/subject-math.svg';

export interface SubjectVisual {
  /** Card illustration. `null` when the subject has no artwork yet. */
  art: React.FC<SvgProps> | null;
  /** Wide banner for the subject screen. `null` until artwork exists. */
  hero?: number | null;
  /** Local-language name printed under the English one. */
  nativeName: string | null;
  /** Pastel card fill, top and bottom of the vertical wash. */
  fill: readonly [string, string];
  /** Colour of the subject's credit disc and its label. */
  accent: string;
}

/**
 * Per-subject artwork, local-language label and pastel palette, keyed by the
 * subject's English name.
 *
 * None of this is in the API — `Subject` carries only an id, a name and an
 * order — and the design gives each subject its own illustration and colour, so
 * the mapping lives here until the backend can serve it. Matching is on the
 * lowercased name, so a subject renamed in the admin panel silently falls back
 * rather than breaking.
 */
const VISUALS: Record<string, SubjectVisual> = {
  english: {
    art: SubjectEnglish,
    hero: require('@/assets/images/subject-hero-english.png'),
    nativeName: 'इंग्लिश',
    fill: ['#d6ecfd', '#c2e5fb'],
    accent: '#3aa0e0',
  },
  math: {
    art: SubjectMath,
    nativeName: 'गणित',
    fill: ['#e9dcfa', '#d3bcf3'],
    accent: '#8e5abf',
  },
  maths: {
    art: SubjectMath,
    nativeName: 'गणित',
    fill: ['#e9dcfa', '#d3bcf3'],
    accent: '#8e5abf',
  },
  mathematics: {
    art: SubjectMath,
    nativeName: 'गणित',
    fill: ['#e9dcfa', '#d3bcf3'],
    accent: '#8e5abf',
  },
  evs: {
    art: SubjectEvs,
    nativeName: 'परिसर अभ्यास',
    fill: ['#fdf0d8', '#fae3bb'],
    accent: '#e0a33a',
  },
  marathi: {
    art: null,
    nativeName: 'मराठी',
    fill: ['#dff5ee', '#c7ece0'],
    accent: '#2f9e79',
  },
  hindi: {
    art: null,
    nativeName: 'हिंदी',
    fill: ['#fde4ec', '#f9cfdd'],
    accent: '#bf5a89',
  },
  science: {
    art: null,
    nativeName: 'विज्ञान',
    fill: ['#e2f6e6', '#cbeed3'],
    accent: '#4f9e5a',
  },
};

/**
 * The palette used for a subject with no entry above. Deterministic on the id
 * so a given subject keeps the same colour between renders and screens.
 */
const FALLBACKS: readonly SubjectVisual[] = [
  { art: null, nativeName: null, fill: ['#d6ecfd', '#c2e5fb'], accent: '#3aa0e0' },
  { art: null, nativeName: null, fill: ['#e9dcfa', '#d3bcf3'], accent: '#8e5abf' },
  { art: null, nativeName: null, fill: ['#fdf0d8', '#fae3bb'], accent: '#e0a33a' },
  { art: null, nativeName: null, fill: ['#dff5ee', '#c7ece0'], accent: '#2f9e79' },
  { art: null, nativeName: null, fill: ['#fde4ec', '#f9cfdd'], accent: '#bf5a89' },
];

function hash(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Resolve a subject's visuals. Unknown subjects get a stable pastel and no
 * illustration — the card falls back to its initial, which is honest about the
 * missing artwork instead of borrowing another subject's.
 */
export function subjectVisual(subject: { id: string; name: string }): SubjectVisual {
  const key = subject.name.trim().toLowerCase();
  return VISUALS[key] ?? FALLBACKS[hash(subject.id) % FALLBACKS.length];
}
