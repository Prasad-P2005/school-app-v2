/**
 * Two things the lesson screen needs from a topic's Markdown: where to cut it
 * into pages, and what it sounds like read aloud.
 *
 * Both live here rather than in `rich-content.tsx` because that component hands
 * its Markdown to a WebView and never sees the words as strings. Text-to-speech
 * needs the words in JavaScript, so the parsing happens on this side.
 */

/**
 * A page break: a level-2 heading, and only a level-2 heading. `###` stays
 * inside its page — the seed content writes "### Let us talk about it" as part
 * of a section, and splitting there would strand two bullet points on a page of
 * their own.
 */
const PAGE_BREAK = /^\s{0,3}##(?!#)\s+/;

/**
 * Cuts a topic explanation into the pages the child steps through.
 *
 * Text before the first `##` joins the first page rather than becoming a page
 * of its own, so a lesson never opens on a stray orphan line. An explanation
 * with no `##` at all comes back as a single page, which is exactly how the
 * screen behaved before it was paced.
 */
export function splitIntoPages(markdown: string): string[] {
  const sections: string[][] = [];
  const lead: string[] = [];
  let current: string[] | null = null;

  for (const line of markdown.split('\n')) {
    if (PAGE_BREAK.test(line)) {
      current = [line];
      sections.push(current);
    } else if (current) {
      current.push(line);
    } else {
      lead.push(line);
    }
  }

  if (sections.length === 0) {
    const only = markdown.trim();
    return only ? [only] : [];
  }

  const pages = sections.map((section) => section.join('\n').trim());
  const preamble = lead.join('\n').trim();
  if (preamble) pages[0] = `${preamble}\n\n${pages[0]}`;
  return pages;
}

/**
 * Turns Markdown into something worth hearing.
 *
 * The order of these replacements matters. Escaped blanks are handled before
 * backslashes are stripped, and links are unwrapped before emphasis, or the
 * URL ends up spoken character by character.
 */
export function markdownToSpeech(markdown: string): string {
  const plain = markdown
    // Code has no place in a Class 1 lesson. If it appears, drop it rather than
    // spell out the punctuation.
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    // An image is not speech. Its alt text is.
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    // Fill-in-the-blank. `english-unit-1.ts` writes these as \_\_\_ so Markdown
    // does not eat them as emphasis. Spoken, a run of underscores is one word.
    // Three or more, so a genuine __bold__ falls through to the emphasis rules.
    .replace(/(?:\\?_){3,}/g, ' blank ')
    // A trailing backslash is a hard line break, not a character.
    .replace(/\\$/gm, ' ')
    .replace(/\\([_*[\]()#\-.])/g, '$1')
    // Line-leading block markers: headings, quotes, bullets, numbers.
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/^\s*(?:[-*+]|\d+[.)])\s+/gm, '')
    // Horizontal rules and table scaffolding.
    .replace(/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/gm, ' ')
    .replace(/^\s*\|?[-: |]+\|[-: |]*$/gm, ' ')
    .replace(/\|/g, ' ')
    // Emphasis.
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/[ \t]+/g, ' ');

  // Join the surviving lines into sentences. A poem's lines carry no full
  // stops, and without one the voice runs them together into a single breath.
  return plain
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .reduce((spoken, line) => {
      if (!spoken) return line;
      return /[.!?:,;]$/.test(spoken) ? `${spoken} ${line}` : `${spoken}. ${line}`;
    }, '')
    .trim();
}
