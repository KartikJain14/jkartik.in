import type { APIRoute } from 'astro';
import { marked } from 'marked';
import { EMAIL } from '../data/site';
import { getPosts } from '../lib/content';
import { NAME } from '../lib/seo';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The whole article, for feed readers and for sites that import from a feed. Addresses are made complete, since a reader isn't on this site. */
const full = (body: string, abs: (path: string) => string) =>
  (marked.parse(body, { async: false }) as string)
    .replace(/<source\b[^>]*>/g, '')
    .replace(/\b(href|src)="(\/[^"]*)"/g, (_, name, path) => `${name}="${abs(path)}"`)
    .replaceAll(']]>', ']]]]><![CDATA[>');

export const GET: APIRoute = async ({ site }) => {
  const abs = (path: string) => new URL(path, site).href;
  const posts = await getPosts();
  const by = `${EMAIL} (${NAME})`;
  const last = Math.max(...posts.map((p) => (p.data.updated ?? p.data.date).valueOf()));
  const items = posts.map((p) => {
    const url = abs(`/blog/${p.id}/`);
    return `<item><title>${esc(p.data.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><description>${esc(p.data.description)}</description><pubDate>${p.data.date.toUTCString()}</pubDate><category>${esc(p.data.tag)}</category><author>${by}</author><atom:updated>${(p.data.updated ?? p.data.date).toISOString()}</atom:updated><content:encoded><![CDATA[${full(p.body ?? '', abs)}]]></content:encoded></item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><title>Kartik Jain — Writing</title><description>Things Kartik Jain built, broke or had to keep running. Backend engineering and security, from Mumbai.</description><link>${abs('/')}</link><language>en</language><atom:link href="${abs('/rss.xml')}" rel="self" type="application/rss+xml"/><managingEditor>${by}</managingEditor><webMaster>${by}</webMaster>${posts.length ? `<lastBuildDate>${new Date(last).toUTCString()}</lastBuildDate>` : ''}<image><url>${abs('/kartik.png')}</url><title>Kartik Jain — Writing</title><link>${abs('/')}</link></image>${items.join('')}</channel></rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
