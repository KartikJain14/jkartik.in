// Markdown and search text of every public page, for assistants that ask for text/markdown and for
// /.well-known/search. Runs at the end of every build (astro.config.mjs) on the folder that build wrote.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { parse } from 'parse5';
import { agentSearchMetadata, escapeMarkdown } from '../src/lib/agent-search.mjs';

const agent = agentSearchMetadata();
const origin = new URL(agent.endpoint).origin;
const omittedTags = new Set(['dialog', 'footer', 'form', 'input', 'nav', 'noscript', 'script', 'select', 'source', 'style', 'svg', 'template', 'textarea']);
const blocks = new Set(['article', 'aside', 'dd', 'details', 'div', 'dl', 'figcaption', 'figure', 'header', 'main', 'p', 'section']);
const inlineLabels = new Set(['a', 'b', 'i', 'small', 'span', 'strong', 'time']);

const children = (node) => node?.childNodes ?? [];
const attr = (node, name) => node?.attrs?.find((item) => item.name === name)?.value;
const compact = (value) => value.replace(/\s+/g, ' ').trim();
const block = (value) => value.trim() ? `\n\n${value.trim()}\n\n` : '';

function* elements(node) {
  for (const child of children(node)) {
    if (child.tagName) yield child;
    yield* elements(child);
  }
}

const classes = (node) => attr(node, 'class')?.split(' ') ?? [];
// parts of the page that are controls or repeats, not content
const controls = ['skip', 'toc', 'toc-line', 'filters', 'trail', 'pad', 'to-top'];

function isOmitted(node) {
  const inside = classes(node.parentNode);
  if ((inside.includes('zoom') && classes(node).includes('sr-only')) || (inside.includes('code') && node.tagName === 'figcaption')) return true;
  return omittedTags.has(node.tagName) || classes(node).some((name) => controls.includes(name)) || attr(node, 'hidden') !== undefined || attr(node, 'aria-hidden') === 'true';
}

function visibleText(node, separator = ' ') {
  if (isOmitted(node)) return '';
  if (node.nodeName === '#text') return node.value;
  if (node.tagName === 'img') return attr(node, 'alt') ?? '';
  return children(node).map((child) => visibleText(child, separator)).join(separator);
}

function linkTarget(value, base) {
  const url = value && URL.parse(value, base);
  return url && ['https:', 'http:', 'mailto:', 'tel:'].includes(url.protocol) ? `<${url.href}>` : '';
}

function renderTable(node, base) {
  const rows = [...elements(node)].filter(({ tagName }) => tagName === 'tr').map((row) =>
    children(row).filter(({ tagName }) => tagName === 'th' || tagName === 'td').map((cell) =>
      compact(renderChildren(cell, base)).replaceAll('|', '\\|'),
    ),
  );
  if (!rows.length || !rows[0].length) return '';
  rows.splice(1, 0, rows[0].map(() => '---'));
  return block(rows.map((row) => `| ${row.join(' | ')} |`).join('\n'));
}

function renderChildren(node, base) {
  let rendered = '';
  let previousTag;
  for (const child of children(node)) {
    const value = toMarkdown(child, base);
    if (!value) continue;
    const adjacentLabels = inlineLabels.has(previousTag) && inlineLabels.has(child.tagName);
    const stackLabel = attr(child, 'class')?.split(' ').includes('stack');
    if ((adjacentLabels || stackLabel) && /\S$/.test(rendered) && /^\S/.test(value)) rendered += ' ';
    rendered += value;
    previousTag = child.tagName;
  }
  return rendered;
}

function toMarkdown(node, base) {
  if (isOmitted(node)) return '';
  if (node.nodeName === '#text') return escapeMarkdown(node.value.replace(/\s+/g, ' '));

  const tag = node.tagName;
  if (tag === 'pre' || tag === 'code') {
    const value = visibleText(node, '').replace(/\r\n/g, '\n');
    const longestRun = Math.max(0, ...[...value.matchAll(/`+/g)].map(([run]) => run.length));
    if (tag === 'code') {
      const fence = '`'.repeat(longestRun + 1);
      const padding = longestRun ? ' ' : '';
      return `${fence}${padding}${value}${padding}${fence}`;
    }
    const fence = '`'.repeat(Math.max(3, longestRun + 1));
    const language = attr(node, 'data-language')?.match(/^[\w+-]+$/)?.[0] ?? '';
    return block(`${fence}${language}\n${value.replace(/\n$/, '')}\n${fence}`);
  }
  if (tag === 'img') {
    const alt = attr(node, 'alt');
    const url = linkTarget(attr(node, 'src') || attr(node, 'data-src'), base);
    return alt && url ? `![${escapeMarkdown(alt)}](${url})` : '';
  }
  if (tag === 'ol' || tag === 'ul') {
    const start = Number(attr(node, 'start')) || 1;
    const items = children(node).filter((child) => child.tagName === 'li' && !isOmitted(child))
      .map((item) => renderChildren(item, base).trim()).filter(Boolean);
    return block(items.map((item, index) => {
      const marker = tag === 'ol' ? `${start + index}. ` : '- ';
      const content = item.replaceAll('\n', `\n${' '.repeat(marker.length)}`);
      return `${marker}${content}`;
    }).join('\n'));
  }
  if (tag === 'table') return renderTable(node, base);
  if (tag === 'button') {
    // a word or a name you can press is still part of its sentence or heading
    if (/^(p|h[1-6])$/.test(node.parentNode?.tagName ?? '')) return renderChildren(node, base);
    const code = children(node).find(({ tagName }) => tagName === 'code');
    return code ? toMarkdown(code, base) : '';
  }

  const value = renderChildren(node, base);
  if (/^h[1-6]$/.test(tag ?? '')) return block(`${'#'.repeat(Number(tag[1]))} ${compact(value)}`);
  if (blocks.has(tag)) return block(value);
  const inline = value.trim();
  switch (tag) {
    case 'a': {
      if (classes(node).includes('anchor')) return value; // a heading's link to itself
      const target = linkTarget(attr(node, 'href'), base);
      if (!inline || !target) return value;
      if (attr(node, 'class')?.split(' ').includes('row')) {
        const [title, ...details] = children(node).map((child) => toMarkdown(child, base).trim()).filter(Boolean);
        return block([`[${title}](${target})`, ...details].join('\n\n'));
      }
      if (!inline.includes('\n')) return `[${inline}](${target})`;
      if (/^#{1,6} (.+)$/m.test(inline)) {
        return block(inline.replace(/^(#{1,6}) (.+)$/m, (_, level, title) => `${level} [${title}](${target})`));
      }
      return block(`${inline}\n\n[Open link](${target})`);
    }
    case 'b':
    case 'strong': return inline ? `**${inline}**` : '';
    case 'i':
    case 'em': return inline ? `*${inline}*` : '';
    case 's':
    case 'del': return inline ? `~~${inline}~~` : '';
    case 'blockquote': return block(inline.split('\n').map((line) => `> ${line}`).join('\n'));
    case 'dt': return block(`**${inline}**`);
    case 'summary': return block(/^#{1,6} /m.test(inline) ? inline : `**${inline}**`);
    case 'hr': return block('---');
    case 'br': return '  \n';
    default: return value;
  }
}

function compactMarkdown(value) {
  let fenceLength = 0;
  const lines = [];
  for (const line of value.split('\n')) {
    const fence = line.match(/^[\s>]*(`{3,})(.*)$/);
    if (fence) {
      if (!fenceLength) fenceLength = fence[1].length;
      else if (fence[1].length >= fenceLength && !fence[2].trim()) fenceLength = 0;
    }
    if (fenceLength || line.trim() || lines.at(-1)?.trim()) lines.push(line);
  }
  return lines.join('\n').trim();
}

async function readPage(dist, url) {
  if (url.origin !== origin || !url.pathname.endsWith('/') || url.search || url.hash) return;
  const localPath = resolve(dist, `.${decodeURIComponent(url.pathname)}index.html`);
  if (!localPath.startsWith(`${dist}${sep}`)) throw new Error(`Invalid sitemap path ${url.href}`);

  const document = parse(await readFile(localPath, 'utf8'));
  const html = children(document).find(({ tagName }) => tagName === 'html');
  const head = children(html).find(({ tagName }) => tagName === 'head');
  const body = children(html).find(({ tagName }) => tagName === 'body');
  const meta = (name) => attr(children(head).find((node) => node.tagName === 'meta' && attr(node, 'name') === name), 'content');
  const canonical = attr(children(head).find((node) => node.tagName === 'link' && attr(node, 'rel') === 'canonical'), 'href');
  if (canonical !== url.href || /\bnoindex\b/i.test(meta('robots') ?? '')) {
    throw new Error(`Noncanonical or non-public sitemap page ${url.href}`);
  }

  const titleNode = [...elements(body)].find(({ tagName }) => tagName === 'h1');
  const title = titleNode && compact(visibleText(titleNode));
  const description = meta('description');
  if (!title || !description) throw new Error(`Missing title or description on ${url.href}`);

  const metadata = Object.entries(agent).map(([name, value]) => `  ${name}: ${JSON.stringify(value)}`).join('\n');
  const content = compactMarkdown(renderChildren(body, url));
  if (!content) throw new Error(`Missing public content on ${url.href}`);

  return {
    path: url.pathname,
    title,
    description,
    markdown: `---\nagent:\n${metadata}\n---\n\n${content}\n`,
    text: compact(visibleText(body)),
  };
}

/** @param {string} dist absolute path of the built site */
export async function buildAgentContent(dist) {
  const sitemap = await readFile(join(dist, 'sitemap.xml'), 'utf8');
  // Only page loc elements count. The sitemap also includes nested image:loc entries.
  const urls = [...sitemap.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)].map(([, loc]) => new URL(loc));
  const pages = (await Promise.all(urls.map((url) => readPage(dist, url)))).filter(Boolean);
  if (!pages.some((page) => page.path === '/')) throw new Error('The portfolio homepage is missing from the agent content index');

  const output = join(dist, '.agent-content');
  await mkdir(output, { recursive: true });
  await writeFile(join(output, 'index.json'), JSON.stringify(pages));
  return pages.length;
}
