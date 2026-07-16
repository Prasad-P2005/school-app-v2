import { type CSSProperties, useEffect, useMemo, useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { FontSizes } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

/**
 * Web build of {@link RichContent}. `react-native-webview` has no web
 * implementation, and on web we already run inside a real browser — so here we
 * render the Markdown + LaTeX straight into a DOM node instead of a WebView.
 * markdown-it and KaTeX are loaded from a CDN into the page once, mirroring the
 * native version's rendering (inline `$…$` / `$$…$$`, block `\[…\]` / `\(…\)`).
 */

const KATEX_VERSION = '0.16.11';
const MARKDOWN_IT_VERSION = '14.1.0';

// Plain-ASCII markers that markdown-it leaves untouched, so extracted math can
// be swapped back into the rendered HTML afterwards. Kept in sync with the
// native variant's tokens.
const MATH_OPEN = 'wZqMathZw';
const MATH_CLOSE = 'wZqEndZw';
const DOLLAR = 'wZqDollarZw';

type LibWindow = Window & {
  markdownit?: (opts?: Record<string, unknown>) => { render(src: string): string };
  katex?: { renderToString(tex: string, opts?: Record<string, unknown>): string };
};

// Scoped so these rules only touch content this component renders. Colours are
// driven by CSS variables set inline per-instance, so the sheet is theme-static
// and injected once.
const SCOPED_CSS = `
.rc-root { color: var(--rc-text); font-family: 'Poppins', -apple-system, Roboto, system-ui, sans-serif; font-size: var(--rc-size); line-height: 1.6; word-wrap: break-word; }
.rc-root > *:first-child { margin-top: 0; }
.rc-root > *:last-child { margin-bottom: 0; }
.rc-root p { margin: 0 0 0.85em; }
.rc-root h1, .rc-root h2, .rc-root h3, .rc-root h4, .rc-root h5, .rc-root h6 { line-height: 1.3; margin: 1em 0 0.5em; font-weight: 600; }
.rc-root h1 { font-size: 1.5em; } .rc-root h2 { font-size: 1.3em; } .rc-root h3 { font-size: 1.15em; }
.rc-root h4, .rc-root h5, .rc-root h6 { font-size: 1em; }
.rc-root a { color: var(--rc-link); text-decoration: none; }
.rc-root ul, .rc-root ol { margin: 0 0 0.85em; padding-left: 1.4em; }
.rc-root li { margin: 0.25em 0; }
.rc-root strong { font-weight: 600; }
.rc-root hr { border: none; border-top: 1px solid var(--rc-border); margin: 1.2em 0; }
.rc-root blockquote { margin: 0 0 0.85em; padding: 0.2em 0 0.2em 0.9em; border-left: 3px solid var(--rc-border); color: var(--rc-muted); }
.rc-root code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.9em; background: var(--rc-code-bg); padding: 0.12em 0.35em; border-radius: 4px; }
.rc-root pre { background: var(--rc-code-bg); padding: 0.8em 1em; border-radius: 10px; overflow-x: auto; margin: 0 0 0.85em; }
.rc-root pre code { background: none; padding: 0; }
.rc-root img { max-width: 100%; height: auto; border-radius: 10px; }
.rc-root table { border-collapse: collapse; width: 100%; display: block; overflow-x: auto; margin: 0 0 0.85em; }
.rc-root th, .rc-root td { border: 1px solid var(--rc-border); padding: 0.4em 0.6em; text-align: left; }
.rc-root .katex { font-size: 1.05em; }
.rc-root .katex-display { margin: 0.7em 0; overflow-x: auto; overflow-y: hidden; padding: 2px 0; }
.rc-root .rc-math-error { color: var(--rc-text); background: rgba(220, 38, 38, 0.12); }
`;

function injectOnce(id: string, make: () => HTMLElement) {
  if (document.getElementById(id)) return;
  const el = make();
  el.id = id;
  document.head.appendChild(el);
}

function loadScript(id: string, src: string): Promise<void> {
  return new Promise((resolve) => {
    const existing = document.getElementById(id) as HTMLScriptElement | null;
    if (existing) {
      if (existing.dataset.loaded) resolve();
      else {
        existing.addEventListener('load', () => resolve());
        existing.addEventListener('error', () => resolve());
      }
      return;
    }
    const script = document.createElement('script');
    script.id = id;
    script.src = src;
    script.addEventListener('load', () => {
      script.dataset.loaded = '1';
      resolve();
    });
    script.addEventListener('error', () => resolve());
    document.head.appendChild(script);
  });
}

let libsPromise: Promise<void> | null = null;

// Load KaTeX/markdown-it (+ their CSS and the Poppins face) into the page once.
function ensureLibs(): Promise<void> {
  if (typeof document === 'undefined') return Promise.resolve();
  if (libsPromise) return libsPromise;

  injectOnce('rc-katex-css', () => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://cdn.jsdelivr.net/npm/katex@${KATEX_VERSION}/dist/katex.min.css`;
    return link;
  });
  injectOnce('rc-poppins-css', () => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap';
    return link;
  });
  injectOnce('rc-scoped-css', () => {
    const styleEl = document.createElement('style');
    styleEl.textContent = SCOPED_CSS;
    return styleEl;
  });

  libsPromise = Promise.all([
    loadScript('rc-markdown-it', `https://cdn.jsdelivr.net/npm/markdown-it@${MARKDOWN_IT_VERSION}/dist/markdown-it.min.js`),
    loadScript('rc-katex', `https://cdn.jsdelivr.net/npm/katex@${KATEX_VERSION}/dist/katex.min.js`),
  ]).then(() => undefined);

  return libsPromise;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Mirror of the native WebView's pipeline: pull math out before Markdown runs so
// Markdown never mangles TeX (e.g. reading $a_b$ underscores as emphasis).
function process(content: string): string {
  const w = window as LibWindow;
  const md = w.markdownit;
  const katex = w.katex;
  if (!md) return `<p>${escapeHtml(content)}</p>`;

  const renderer = md({ html: false, linkify: true, breaks: false, typographer: true });
  const store: string[] = [];

  const renderMath = (tex: string, display: boolean): string => {
    if (!katex) return escapeHtml(tex);
    try {
      return katex.renderToString(tex.trim(), {
        displayMode: display,
        throwOnError: false,
        strict: false,
        output: 'html',
      });
    } catch {
      return `<code class="rc-math-error">${escapeHtml(tex)}</code>`;
    }
  };

  const stash = (html: string): string => {
    store.push(html);
    return `${MATH_OPEN}${store.length - 1}${MATH_CLOSE}`;
  };

  // Protect escaped dollars (\$) so they are treated as literal '$'.
  let text = content.replace(/\\\$/g, DOLLAR);
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, t: string) => stash(renderMath(t, true)));
  text = text.replace(/\\\[([\s\S]+?)\\\]/g, (_, t: string) => stash(renderMath(t, true)));
  text = text.replace(/\$([^\$\n]+?)\$/g, (_, t: string) => stash(renderMath(t, false)));
  text = text.replace(/\\\(([\s\S]+?)\\\)/g, (_, t: string) => stash(renderMath(t, false)));
  text = text.split(DOLLAR).join('$');

  let html = renderer.render(text);
  html = html.replace(/wZqMathZw(\d+)wZqEndZw/g, (_, i: string) => store[Number(i)]);
  return html;
}

export function RichContent({ content, style }: { content: string; style?: StyleProp<ViewStyle> }) {
  const text = useThemeColor({}, 'text');
  const link = useThemeColor({}, 'link');
  const codeBg = useThemeColor({}, 'surface');
  const muted = useThemeColor({}, 'muted');
  const border = useThemeColor({}, 'border');

  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    ensureLibs().then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Before the libraries land, show the raw text so there is no blank flash.
  const html = useMemo(
    () => (ready ? process(content) : `<p>${escapeHtml(content)}</p>`),
    [ready, content]
  );

  if (!content?.trim()) return null;

  const cssVars = {
    '--rc-text': text,
    '--rc-link': link,
    '--rc-code-bg': codeBg,
    '--rc-muted': muted,
    '--rc-border': border,
    '--rc-size': `${FontSizes.body}px`,
  } as CSSProperties;

  return (
    <View style={style}>
      <div
        className="rc-root"
        style={cssVars}
        onClick={(event) => {
          const anchor = (event.target as HTMLElement).closest('a');
          if (anchor?.getAttribute('href')) {
            event.preventDefault();
            window.open(anchor.href, '_blank', 'noopener,noreferrer');
          }
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </View>
  );
}
