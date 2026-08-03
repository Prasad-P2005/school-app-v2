/**
 * Shared types and authoring helpers for the seed content tree.
 *
 * The content itself lives one file per standard (`class-1.ts`, `class-2.ts`,
 * `class-3.ts`) and is stitched together by `index.ts`. `scripts/seed-data.ts`
 * only turns that tree into rows and inserts it.
 *
 * Content notes for authors:
 * - Topic `explanation` is rendered by the app's RichContent WebView, which runs
 *   markdown-it + KaTeX. So it supports **Markdown** (headings, lists, tables,
 *   bold, blockquotes) AND **LaTeX** — inline `$…$` / `\(…\)` and display
 *   `$$…$$` / `\[…\]`. Write explanations as real mini-lessons.
 * - These are primary-school standards (Class 1–3), so keep sentences short and
 *   use LaTeX sparingly — a Class 1 child reads `5 + 3 = 8`, not `\times`-heavy
 *   notation. Save display maths for Class 3.
 * - Test questions/options/explanations render as PLAIN React Native text (no
 *   Markdown, no KaTeX). Use readable Unicode math there (×, ÷, ², √, ≥, ½, π, °),
 *   never `$…$`.
 * - Explanations are authored with the `md` tag (String.raw) so LaTeX backslashes
 *   survive verbatim. Because it is still a template literal, never write the
 *   two-character sequence `${` inside an explanation (it would interpolate).
 */

/** String.raw tag: keeps LaTeX backslashes (\frac, \times, \sqrt, …) literal. */
export const md = String.raw;

export type SeedOption = { text: string; correct?: boolean };
export type SeedQuestion = { question: string; explanation?: string; options: SeedOption[] };
export type SeedImage = { caption?: string };
export type SeedTopic = {
  title: string;
  explanation: string;
  estimatedDuration: number; // minutes
  images?: SeedImage[];
  /**
   * The topic's numbered activity list, shown as a checklist on the topic
   * screen. Plain text — no Markdown — one string per step.
   */
  activities?: string[];
  /**
   * Where the topic's video lives. Either an ordinary URL, or `local:<key>` for
   * a clip bundled with the app, which `expo-app/lib/local-videos.ts` maps to a
   * `require()`. Bundled clips play offline and cost nothing to host.
   */
  videoUrl?: string;
};
export type SeedChapter = {
  title: string;
  description?: string;
  topics: SeedTopic[];
  test: { title: string; questions: SeedQuestion[] };
  practice: { title: string; instructions?: string };
};
export type SeedSubject = { name: string; chapters: SeedChapter[] };
export type SeedStandard = { name: string; subjects: SeedSubject[] };

/**
 * Compact test-question helper: pass the question, the explanation shown after
 * answering, then the options. Prefix the correct option with `*`.
 */
export const q = (question: string, explanation: string, ...opts: string[]): SeedQuestion => ({
  question,
  explanation,
  options: opts.map((o) => (o.startsWith('*') ? { text: o.slice(1).trim(), correct: true } : { text: o })),
});
