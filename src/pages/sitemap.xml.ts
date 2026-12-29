// Every page, post, project and PDF, found by itself: a new file in src/pages, src/content or public/resume
// is enough. Pages marked noindex stay out. Dates are when the thing itself last changed.
import type { APIRoute } from 'astro';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { cardFor, getPosts, getProjects, getServices } from '../lib/content';
import { SITE, DEFAULT_OG } from '../lib/seo';

const day = (d: Date) => d.toISOString().slice(0, 10);
/** Last commit that touched a file (needs full git history at build), or the file's own date outside git. */
const changed = (path: string): string => {
  try {
    const date = execFileSync('git', ['log', '-1', '--format=%cs', '--', path], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    if (date) return date;
  } catch { /* not a git checkout */ }
  return existsSync(path) ? day(statSync(path).mtime) : day(new Date());
};
const latest = (...dates: string[]) => dates.sort().at(-1) ?? day(new Date());
const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (path: string) => new URL(encodeURI(path), SITE).href;

type Often = 'weekly' | 'monthly' | 'yearly';
interface Entry { path: string; date: string; often: Often; priority: string; images?: string[] }

export const GET: APIRoute = async () => {
  const [posts, projects, services] = await Promise.all([getPosts(), getProjects(), getServices()]);
  const serviceEntries: Entry[] = services.map((s) => ({ path: `/hire/${s.id}/`, date: changed(`src/content/services/${s.id}.md`), often: 'monthly', priority: '0.8' }));
  const postEntries: Entry[] = posts.map((p) => ({
    path: `/blog/${p.id}/`, date: day(p.data.updated ?? p.data.date), often: 'yearly', priority: '0.6', images: [cardFor(p)],
  }));
  const projectEntries: Entry[] = projects.map((p) => ({
    path: `/projects/${p.id}/`, date: changed(`src/content/projects/${p.id}.md`), often: 'yearly', priority: '0.6', images: [cardFor(p)],
  }));
  const pdfs = ['/Kartik_Resume.pdf', ...readdirSync('public/resume').filter((f) => f.toLowerCase().endsWith('.pdf')).sort().map((f) => `/resume/${f}`)].filter((f) => existsSync(`public${f}`));
  const pdfEntries: Entry[] = pdfs.map((path, i) => ({ path, date: changed(`public${path}`), often: 'monthly', priority: i ? '0.6' : '0.8' }));

  const newestPost = latest(...postEntries.map((e) => e.date));
  const newestProject = latest(...projectEntries.map((e) => e.date));
  const research = changed('src/data/disclosures.ts');
  // pages whose content lives somewhere else than in the page file, and how much they matter
  const known: Record<string, Partial<Entry>> = {
    '/': { date: latest(newestPost, newestProject, research, changed('src/data/home.ts')), often: 'weekly', priority: '1.0', images: ['/kartik.png', DEFAULT_OG.src] },
    '/hire/': { date: latest(changed('src/data/hire.ts'), changed('src/data/showcase.ts')), priority: '0.9' },
    '/resume/': { date: latest(...pdfEntries.map((e) => e.date)), priority: '0.9' },
    '/research/': { date: research, priority: '0.8' },
    '/projects/': { date: newestProject, priority: '0.7' },
    '/blog/': { date: newestPost, often: 'weekly', priority: '0.7' },
  };
  const pages: Entry[] = readdirSync('src/pages', { recursive: true, encoding: 'utf8' })
    .map((f) => f.replaceAll('\\', '/'))
    .filter((f) => f.endsWith('.astro') && !/[[]|(^|\/)_/.test(f) && !/\bnoindex\b/.test(readFileSync(`src/pages/${f}`, 'utf8')))
    .map((f) => {
      const path = `/${f.replace(/(index)?\.astro$/, '')}`.replace(/([^/])$/, '$1/');
      return { path, date: changed(`src/pages/${f}`), often: 'monthly' as Often, priority: '0.5', ...known[path] };
    })
    .sort((a, b) => Number(b.priority) - Number(a.priority) || a.path.localeCompare(b.path));

  const body = [...pages, ...serviceEntries, ...pdfEntries, ...postEntries, ...projectEntries].map((e) => `  <url>
    <loc>${xml(abs(e.path))}</loc>
    <lastmod>${e.date}</lastmod>
    <changefreq>${e.often}</changefreq>
    <priority>${e.priority}</priority>${(e.images ?? []).map((i) => `\n    <image:image><image:loc>${xml(abs(i))}</image:loc></image:image>`).join('')}
  </url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${body}
</urlset>
`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
