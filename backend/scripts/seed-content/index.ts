import type { SeedStandard } from './types.js';
import { class1 } from './class-1/index.js';

/**
 * The whole seed tree, in the order the standards should appear in the app.
 *
 * Scope: Balbharati **Class 1 only** for now. Class 1 has no separate EVS
 * subject — environmental concepts are taught inside the language and activity
 * work — so the standard carries English and Mathematics.
 *
 * Adding a standard: drop a `class-N/` folder next to `class-1/` exporting a
 * `SeedStandard`, then append it here. Order in this array becomes the
 * standard's `order` column, which is what the app sorts by.
 */
export const content: SeedStandard[] = [class1];

export type { SeedStandard } from './types.js';
