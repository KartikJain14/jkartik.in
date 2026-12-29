// Turns the HTML that Markdown produces into the site's reading elements: code blocks with a file name and a
// copy button, figures that open large, headings you can link to, tables that scroll inside themselves.
// Plain string work with no Node APIs, so the draft preview (/blog/preview/) runs the same code in the browser.

/** @typedef {{ width: number, height: number, drawn?: boolean }} Picture */

const LANGUAGES = {
  ts: 'TypeScript', typescript: 'TypeScript', tsx: 'TypeScript', js: 'JavaScript', javascript: 'JavaScript', jsx: 'JavaScript', mjs: 'JavaScript',
  py: 'Python', python: 'Python', java: 'Java', go: 'Go', rust: 'Rust', rs: 'Rust', c: 'C', cpp: 'C++', cs: 'C#', php: 'PHP', ruby: 'Ruby', kotlin: 'Kotlin', swift: 'Swift', dart: 'Dart',
  sql: 'SQL', json: 'JSON', jsonc: 'JSON', yaml: 'YAML', yml: 'YAML', toml: 'TOML', ini: 'INI', html: 'HTML', css: 'CSS', astro: 'Astro', xml: 'XML', graphql: 'GraphQL', prisma: 'Prisma',
  md: 'Markdown', markdown: 'Markdown', diff: 'Changes', docker: 'Dockerfile', dockerfile: 'Dockerfile', nginx: 'nginx', http: 'HTTP',
};
const SHELL = new Set(['bash', 'sh', 'shell', 'zsh', 'console', 'shellscript', 'shellsession', 'powershell', 'ps1', 'fish']);
const ADMONITIONS = { info: 'Info', warning: 'Warning', error: 'Error', success: 'Success' };

const strip = (/** @type {string} */ html) => html.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&amp;/g, '&');
const esc = (/** @type {string} */ text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const attr = (/** @type {string} */ tag, /** @type {string} */ name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
/** @param {string} text */
export const slugify = (text) => text.toLowerCase().trim().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');

/* ── code ── */
/** @param {string} pre @param {string} open @param {string} inner */
const codeBlock = (pre, open, inner) => {
  const lang = (attr(open, 'data-language') ?? inner.match(/^<code[^>]*class="[^"]*language-([\w+#-]+)/)?.[1] ?? '').toLowerCase();
  const file = attr(open, 'data-file');
  // raw HTML <pre><code> without a language is a command to run
  const shell = SHELL.has(lang) || (!lang && !/astro-code|language-/.test(pre));
  let code = inner.replace(/^<code[^>]*>/, '').replace(/<\/code>\s*$/, '').replace(/\n$/, '');
  const highlighted = /<span class="line/.test(code);
  let continued = false;
  code = code.split('\n').map((line) => {
    const text = strip(line);
    const marks = ['line'];
    if (shell && text.trim() && !text.trim().startsWith('#') && !continued) marks.push('cmd');
    if (lang === 'diff' && /^\+/.test(text)) marks.push('add');
    if (lang === 'diff' && /^-/.test(text)) marks.push('del');
    continued = shell && text.trimEnd().endsWith('\\');
    const body = highlighted ? line.replace(/^<span class="line[^"]*">([\s\S]*)<\/span>$/, '$1') : line;
    return `<span class="${marks.join(' ')}">${body}</span>`;
  }).join('\n');
  const label = file ?? (shell ? 'Terminal' : LANGUAGES[/** @type {keyof typeof LANGUAGES} */ (lang)] ?? (lang && !/^(te?xt|plaintext|plain)$/.test(lang) ? lang : 'Text'));
  return `<figure class="code${shell ? ' shell' : ''}"><figcaption><span>${esc(label)}</span><button type="button" data-copy-code>Copy</button></figcaption><pre tabindex="0"${lang ? ` data-language="${lang}"` : shell ? ' data-language="sh"' : ''}><code>${code}</code></pre></figure>`;
};

/* ── pictures ── */
/** @param {string} html @param {(src: string) => Picture | null} look */
const picture = (html, look) => {
  const img = html.match(/<img\b[^>]*>/)?.[0] ?? '';
  const src = attr(img, 'src') ?? '';
  const info = look(src);
  const sized = html
    .replace(/<(img|source)\b([^>]*?)\s*\/?>/g, (whole, tag, rest) => {
      const from = tag === 'img' ? src : attr(whole, 'srcset') ?? '';
      const size = /\swidth=/.test(rest) ? null : look(from);
      const copies = tag === 'img' && info?.srcset && !/<source\b/.test(html) ? ` srcset="${info.srcset}" sizes="${info.sizes}"` : '';
      const extra = tag === 'img' ? `${/\sloading=/.test(rest) ? '' : ' loading="lazy"'} decoding="async"` : '';
      return `<${tag}${rest.replace(/\stitle="[^"]*"/, '')}${size ? ` width="${size.width}" height="${size.height}"` : ''}${copies}${extra} />`;
    });
  // screenshots kept at their own size, wide pictures as wide as the page allows, drawings printed in the page's ink
  const kind = ['fig', info?.drawn ? 'drawn' : 'shot', info && info.width < 760 ? 'small' : 'wide', info && info.height > info.width * 1.3 ? 'tall' : ''].filter(Boolean);
  const inner = src ? `<a class="zoom" href="${src}" data-zoom${info?.drawn ? '' : ' data-lit'}>${sized}<span class="sr-only">, open larger</span></a>` : sized;
  return { kind: kind.join(' '), style: info ? ` style="--w:${info.width}px"` : '', inner, caption: attr(img, 'title') };
};
const PIC = /<picture\b[\s\S]*?<\/picture>|<img\b[^>]*>/;

/**
 * @param {string} html
 * @param {{ look?: (src: string) => Picture | null }} [options]
 */
export function prose(html, { look = () => null } = {}) {
  /** @type {string[]} */
  const kept = [];
  const keep = (/** @type {string} */ s) => `<!--kept:${kept.push(s) - 1}-->`;
  let tables = 0;

  let out = html
    // code first, so nothing inside it is mistaken for markup
    .replace(/(<pre\b[^>]*>)([\s\S]*?)<\/pre>/g, (whole, open, inner) => keep(codeBlock(whole, open, inner)))
    .replace(/<figure\b([^>]*)>([\s\S]*?)<\/figure>/g, (whole, attrs, inner) => {
      const pic = inner.match(PIC)?.[0];
      if (!pic || /class=/.test(attrs)) return whole;
      const p = picture(pic, look);
      return keep(`<figure class="${p.kind}"${p.style}>${inner.replace(PIC, () => p.inner).trim()}</figure>`);
    })
    // a picture on its own line in Markdown: its "title" becomes the caption
    .replace(/<p>\s*(<img\b[^>]*>)\s*<\/p>/g, (_, img) => {
      const p = picture(img, look);
      return keep(`<figure class="${p.kind}"${p.style}>${p.inner}${p.caption ? `<figcaption>${p.caption}</figcaption>` : ''}</figure>`);
    })
    .replace(/<(h[23])\b([^>]*)>([\s\S]*?)<\/\1>/g, (_, tag, attrs, inner) => {
      const id = attr(` ${attrs}`, 'id') ?? slugify(strip(inner));
      const rest = attrs.replace(/\s*id="[^"]*"/, '');
      return `<${tag}${rest} id="${id}">${/<a\b/.test(inner) ? inner : `<a class="anchor" href="#${id}">${inner}</a>`}</${tag}>`;
    })
    .replace(/<table\b[\s\S]*?<\/table>/g, (table) => `<div class="table-wrap" role="region" aria-label="Table ${++tables}" tabindex="0">${table}</div>`)
    .replace(/<div class="admonition (\w+)">/g, (whole, kind) => {
      const label = ADMONITIONS[/** @type {keyof typeof ADMONITIONS} */ (kind)];
      return label ? `${whole}<p class="adm">${label}</p>` : whole;
    })
    // an empty corner cell is not a heading; a task's box says what it means
    .replace(/<th\b([^>]*)>\s*<\/th>/g, '<td$1></td>')
    .replace(/<input\b(?=[^>]*type="checkbox")(?![^>]*aria-label)/g, (tag, at, all) => `${tag} aria-label="${/^[^>]*\schecked/.test(all.slice(at)) ? 'Done' : 'To do'}"`)
    .replace(/<iframe\b(?![^>]*\sloading=)/g, '<iframe loading="lazy"');

  // figures can hold code and the other way round never happens, so one pass in reverse is enough
  for (let i = kept.length - 1; i >= 0; i--) out = out.replace(`<!--kept:${i}-->`, () => kept[i]);
  return out;
}

/** Every picture a piece of HTML refers to. @param {string} html */
export const picturesIn = (html) => [...new Set([...html.matchAll(/<(?:img|source)\b[^>]*?\s(?:src|srcset)="(\/[^"\s,]+)"/g)].map((m) => m[1]))];
