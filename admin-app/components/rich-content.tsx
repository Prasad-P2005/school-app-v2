import { useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Platform, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { Fonts, FontSizes } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

/**
 * Renders Markdown with embedded LaTeX (KaTeX) for topic content.
 *
 * The app is online-only for topic content, so markdown-it and KaTeX are loaded
 * from a CDN inside an isolated WebView — this keeps combined Markdown+math
 * (inline `$…$` / `$$…$$`, plus `\(…\)` / `\[…\]`) rendering robust without any
 * native modules, so it works in Expo Go. The WebView reports its content height
 * back over the bridge so it lays out inline like normal text (no inner scroll).
 */

// Pinned so a CDN publishing a breaking release can't change how content renders.
const KATEX_VERSION = '0.16.11';
const MARKDOWN_IT_VERSION = '14.1.0';

// Shown briefly before the WebView reports its true height; kept invisible so
// there is no visible box while the first measurement arrives.
const DEFAULT_HEIGHT = 80;

/**
 * Android alone needs native scrollers over the tables: its WebView subtree is
 * deliberately touch-inert (see the render below), so the document's own scroll
 * boxes never see a finger. iOS pans them natively.
 */
const NEEDS_TABLE_OVERLAY = Platform.OS === 'android';

type Palette = {
  text: string;
  background: string;
  link: string;
  codeBg: string;
  muted: string;
  border: string;
  fontSize: number;
};

/** A table's scroll box, measured inside the document and reported over the bridge. */
type TableBox = {
  index: number;
  /** Position within the document, in CSS px — which equals dp at initial-scale=1. */
  top: number;
  left: number;
  width: number;
  height: number;
  /** Full width of the table; greater than `width` means it overflows. */
  scrollWidth: number;
};

function buildHtml(content: string, p: Palette): string {
  // Embed the raw content as a JS string. Escaping every `<` as `<` keeps
  // any `</script>` (or other HTML) in the content from breaking out of the tag.
  const raw = JSON.stringify(content).replace(/</g, '\\u003c');
  const katexCss = `https://cdn.jsdelivr.net/npm/katex@${KATEX_VERSION}/dist/katex.min.css`;
  const katexJs = `https://cdn.jsdelivr.net/npm/katex@${KATEX_VERSION}/dist/katex.min.js`;
  const markdownJs = `https://cdn.jsdelivr.net/npm/markdown-it@${MARKDOWN_IT_VERSION}/dist/markdown-it.min.js`;

  // String.raw so the backslashes in the math regexes below survive into the
  // injected script verbatim (e.g. `\\\$` stays a two-char "\$" matcher).
  return String.raw`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
<link rel="stylesheet" href="${katexCss}" />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" />
<script src="${markdownJs}"></script>
<script src="${katexJs}"></script>
<style>
  * { box-sizing: border-box; }
  /* The WebView is embedded in the topic screen's ScrollView and sized to its
     content, so its own scrolling stays off (see the RN props below). Belt and
     braces: overflow hidden stops the document from ever scrolling itself, and
     touch-action pan-x lets vertical drags fall through to the native ScrollView
     while still allowing wide equations/tables to pan sideways -- together this
     guarantees a single scroll and no phantom sticky header. */
  html, body { margin: 0; padding: 0; overflow: hidden; touch-action: pan-x; }
  body {
    background: ${p.background};
    color: ${p.text};
    font-family: 'Poppins', -apple-system, Roboto, system-ui, sans-serif;
    font-size: ${p.fontSize}px;
    line-height: 1.6;
    -webkit-text-size-adjust: 100%;
    word-wrap: break-word;
  }
  #content > *:first-child { margin-top: 0; }
  #content > *:last-child { margin-bottom: 0; }
  p { margin: 0 0 0.85em; }
  h1, h2, h3, h4, h5, h6 { line-height: 1.3; margin: 1em 0 0.5em; font-weight: 600; }
  h1 { font-size: 1.5em; } h2 { font-size: 1.3em; } h3 { font-size: 1.15em; }
  h4, h5, h6 { font-size: 1em; }
  a { color: ${p.link}; text-decoration: none; }
  ul, ol { margin: 0 0 0.85em; padding-left: 1.4em; }
  li { margin: 0.25em 0; }
  strong { font-weight: 600; }
  hr { border: none; border-top: 1px solid ${p.border}; margin: 1.2em 0; }
  blockquote {
    margin: 0 0 0.85em;
    padding: 0.2em 0 0.2em 0.9em;
    border-left: 3px solid ${p.border};
    color: ${p.muted};
  }
  code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 0.9em;
    background: ${p.codeBg};
    padding: 0.12em 0.35em;
    border-radius: 4px;
  }
  pre {
    background: ${p.codeBg};
    padding: 0.8em 1em;
    border-radius: 10px;
    overflow-x: auto;
    margin: 0 0 0.85em;
  }
  pre code { background: none; padding: 0; }
  img { max-width: 100%; height: auto; border-radius: 10px; }
  /* Each table gets its own horizontally scrollable box (wrapped in JS after
     render). The table itself sizes to its content with a 100% min-width, so a
     narrow table still fills the text column while a wide one overflows the box
     and scrolls, instead of squeezing every column into an unreadable sliver —
     which is what a flat 100% width on the table used to do. */
  .table-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; margin: 0 0 0.85em; }
  .table-scroll::-webkit-scrollbar { height: 4px; }
  .table-scroll::-webkit-scrollbar-thumb { background: ${p.border}; border-radius: 2px; }
  table { border-collapse: collapse; width: auto; min-width: 100%; margin: 0; }
  /* Cells stay on one line so a wide table actually overflows its box and can be
     panned, rather than collapsing into a column of single letters. */
  th, td { border: 1px solid ${p.border}; padding: 0.4em 0.6em; text-align: left; white-space: nowrap; }
  .katex { font-size: 1.05em; }
  /* Let long display equations scroll instead of forcing the page wider. */
  .katex-display { margin: 0.7em 0; overflow-x: auto; overflow-y: hidden; padding: 2px 0; }
  .math-error { color: ${p.text}; background: rgba(220, 38, 38, 0.12); }
</style>
</head>
<body>
<div id="content"></div>
<script>
  (function () {
    var RAW = ${raw};

    // Plain-ASCII markers that markdown-it leaves untouched (letters + a digit
    // index, no markdown-special chars), so extracted math can be swapped back
    // into the rendered HTML afterwards.
    var MATH_OPEN = 'wZqMathZw';
    var MATH_CLOSE = 'wZqEndZw';
    var DOLLAR = 'wZqDollarZw';

    function post(obj) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify(obj));
      }
    }

    function esc(s) {
      return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function renderMath(tex, display) {
      try {
        return katex.renderToString(tex.trim(), {
          displayMode: display,
          throwOnError: false,
          strict: false,
          output: 'html',
        });
      } catch (e) {
        return '<code class="math-error">' + esc(tex) + '</code>';
      }
    }

    function render() {
      var el = document.getElementById('content');
      if (!window.markdownit) {
        // CDN unreachable — degrade to plain text rather than a blank box.
        el.textContent = RAW;
        return;
      }

      var md = window.markdownit({ html: false, linkify: true, breaks: false, typographer: true });

      // Pull math out before Markdown runs, so Markdown never mangles TeX (e.g.
      // reading $a_b$ underscores as emphasis). Each formula is stashed and
      // replaced with a placeholder, then swapped back into the rendered HTML.
      var store = [];
      var hasKatex = !!window.katex;
      function mathOrRaw(tex, display, open, close) {
        if (!hasKatex) return open + tex + close;
        store.push(renderMath(tex, display));
        return MATH_OPEN + (store.length - 1) + MATH_CLOSE;
      }

      // Protect escaped dollars (\$) so they are treated as literal '$'.
      var text = RAW.replace(/\\\$/g, DOLLAR);

      // Block math first, then inline.
      text = text.replace(/\$\$([\s\S]+?)\$\$/g, function (_, t) { return mathOrRaw(t, true, '$$', '$$'); });
      text = text.replace(/\\\[([\s\S]+?)\\\]/g, function (_, t) { return mathOrRaw(t, true, '\\[', '\\]'); });
      text = text.replace(/\$([^\$\n]+?)\$/g, function (_, t) { return mathOrRaw(t, false, '$', '$'); });
      text = text.replace(/\\\(([\s\S]+?)\\\)/g, function (_, t) { return mathOrRaw(t, false, '\\(', '\\)'); });

      // Restore literal dollars.
      text = text.split(DOLLAR).join('$');

      var html = md.render(text);
      html = html.replace(/wZqMathZw(\d+)wZqEndZw/g, function (_, i) { return store[+i]; });
      el.innerHTML = html;

      // Markdown-it emits bare <table> elements; give each one a scroll box so a
      // wide table pans on its own instead of stretching the page.
      var tables = el.querySelectorAll('table');
      for (var i = 0; i < tables.length; i++) {
        var table = tables[i];
        var box = document.createElement('div');
        box.className = 'table-scroll';
        table.parentNode.insertBefore(box, table);
        box.appendChild(table);
      }
    }

    // Where each table's scroll box sits in the document. Android drives these
    // boxes from a native overlay (the WebView subtree is touch-inert there), so
    // it needs their geometry; see the component below.
    function sendTables() {
      var boxes = document.querySelectorAll('.table-scroll');
      var out = [];
      for (var i = 0; i < boxes.length; i++) {
        var box = boxes[i];
        var rect = box.getBoundingClientRect();
        out.push({
          index: i,
          top: rect.top + (window.scrollY || 0),
          left: rect.left + (window.scrollX || 0),
          width: rect.width,
          height: rect.height,
          scrollWidth: box.scrollWidth
        });
      }
      post({ type: 'tables', tables: out });
    }

    var lastHeight = 0;
    function sendHeight() {
      var h = Math.max(
        document.documentElement.scrollHeight || 0,
        document.body ? document.body.scrollHeight : 0
      );
      if (Math.abs(h - lastHeight) > 1) {
        lastHeight = h;
        post({ type: 'height', height: h });
      }
    }

    // Table geometry shifts with every reflow the height changes on, so the two
    // measurements always travel together.
    function measure() {
      sendHeight();
      sendTables();
    }

    // Open tapped links in the system browser instead of navigating the WebView.
    document.addEventListener('click', function (e) {
      var node = e.target;
      while (node && node.nodeName !== 'A') node = node.parentNode;
      if (node && node.getAttribute('href')) {
        e.preventDefault();
        post({ type: 'link', href: node.href });
      }
    }, false);

    try {
      render();
    } catch (err) {
      document.getElementById('content').textContent = RAW;
    }

    measure();
    if (window.requestAnimationFrame) requestAnimationFrame(measure);
    window.addEventListener('load', measure);
    // Re-measure once web fonts / KaTeX fonts land, which changes text metrics.
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(measure);
    }
    if (window.ResizeObserver) {
      new ResizeObserver(measure).observe(document.getElementById('content'));
    }
    setTimeout(measure, 400);
  })();
</script>
</body>
</html>`;
}

export function RichContent({ content, style }: { content: string; style?: StyleProp<ViewStyle> }) {
  const text = useThemeColor({}, 'text');
  const background = useThemeColor({}, 'card');
  const link = useThemeColor({}, 'link');
  const codeBg = useThemeColor({}, 'surface');
  const muted = useThemeColor({}, 'muted');
  const border = useThemeColor({}, 'border');

  const html = useMemo(
    () => buildHtml(content, { text, background, link, codeBg, muted, border, fontSize: FontSizes.body }),
    [content, text, background, link, codeBg, muted, border]
  );

  const webRef = useRef<WebView>(null);
  const [height, setHeight] = useState<number>();
  const [tables, setTables] = useState<TableBox[]>([]);

  // A new document must re-measure from scratch, so drop the stale geometry.
  useEffect(() => {
    setHeight(undefined);
    setTables([]);
  }, [html]);

  const onMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'height' && typeof data.height === 'number') {
        setHeight(Math.ceil(data.height));
      } else if (data.type === 'tables' && Array.isArray(data.tables)) {
        setTables(data.tables as TableBox[]);
      } else if (data.type === 'link' && typeof data.href === 'string') {
        Linking.openURL(data.href).catch(() => {});
      }
    } catch {
      // Ignore malformed bridge messages.
    }
  };

  // Only tables that actually overflow get an overlay; the 1px slack absorbs
  // sub-pixel rounding so a table that just fits doesn't grab drags for nothing.
  const scrollableTables = NEEDS_TABLE_OVERLAY ? tables.filter((t) => t.scrollWidth > t.width + 1) : [];

  if (!content?.trim()) return null;

  return (
    // On Android's New Architecture the native WebView consumes the whole touch
    // stream (RN registers no touch emitter for it on Fabric), so a drag that
    // starts over the content never reaches the screen's outer ScrollView — the
    // page won't scroll. Making the WebView subtree transparent to touches on
    // Android hands those drags back to the ScrollView. Trade-off: in-content
    // link taps / horizontal equation panning are inert on Android (iOS keeps
    // them). The video link is a separate native button, so it's unaffected.
    // Wide tables get that panning back through the overlays below.
    <View style={style}>
      <View pointerEvents={Platform.OS === 'android' ? 'none' : 'auto'}>
      <WebView
        ref={webRef}
        originWhitelist={['*']}
        source={{ html }}
        onMessage={onMessage}
        // Sized to its content and embedded in the screen's ScrollView, so the
        // WebView never scrolls itself — drags pass through to the outer scroll.
        scrollEnabled={false}
        // MUST stay false on Android. Per the react-native-webview docs,
        // nestedScrollEnabled={true} makes the WebView call
        // requestDisallowInterceptTouchEvent, which *prevents the parent
        // ScrollView from scrolling* when a drag starts over the WebView — the
        // intermittent "can't scroll over the Overview text" bug. Since this
        // WebView never scrolls itself, it must not claim the gesture.
        nestedScrollEnabled={false}
        showsVerticalScrollIndicator={false}
        overScrollMode="never"
        setBuiltInZoomControls={false}
        style={[
          styles.web,
          { height: height ?? DEFAULT_HEIGHT, backgroundColor: background, opacity: height ? 1 : 0 },
        ]}
      />
      </View>

      {/* One transparent native scroller per overflowing table, parked exactly
          over it. It sits outside the touch-inert subtree, so it does receive
          drags; horizontal ones scroll it and are mirrored into the document's
          own scroll box, while vertical ones pass up to the page as before.
          Android only — on iOS the WebView handles its own panning. */}
      {scrollableTables.map((table) => (
        <ScrollView
          key={table.index}
          horizontal
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={(event) => {
            const x = Math.round(event.nativeEvent.contentOffset.x);
            webRef.current?.injectJavaScript(
              `(function(){var b=document.querySelectorAll('.table-scroll')[${table.index}];` +
                `if(b){b.scrollLeft=${x};}})();true;`,
            );
          }}
          style={[
            styles.tableOverlay,
            { top: table.top, left: table.left, width: table.width, height: table.height },
          ]}>
          <View style={{ width: table.scrollWidth, height: table.height }} />
        </ScrollView>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  web: {
    width: '100%',
    // Fonts are provided by the HTML; this only affects the RN loading fallback.
    fontFamily: Fonts.regular,
  },
  tableOverlay: {
    position: 'absolute',
    backgroundColor: 'transparent',
  },
});
