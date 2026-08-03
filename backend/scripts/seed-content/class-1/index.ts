import type { SeedStandard } from '../types.js';
import { englishUnit1 } from './english-unit-1.js';
import { englishUnits2To8 } from './english-units-2-8.js';
import { evsChapters } from './evs.js';
import { mathematicsChapters } from './mathematics.js';

/**
 * Class 1 (Balbharati).
 *
 * Note on EVS: Balbharati does not publish a separate EVS textbook for Class 1 —
 * environmental ideas are meant to be taught through the language and activity
 * work, and Parisar Abhyas starts as its own subject in Class 3. We carry an EVS
 * subject here anyway, by product decision, so Class 1 students get the same
 * three-subject shape as the higher standards.
 *
 * Subject names are matched (lowercased) by the app's `subjectVisual()` lookup
 * in `expo-app/lib/subject-visuals.ts`, so 'English', 'Mathematics' and 'EVS'
 * must stay spelled that way to keep their artwork and palette.
 */
export const class1: SeedStandard = {
  name: 'Class 1',
  subjects: [
    { name: 'English', chapters: [englishUnit1, ...englishUnits2To8] },
    { name: 'Mathematics', chapters: mathematicsChapters },
    { name: 'EVS', chapters: evsChapters },
  ],
};
