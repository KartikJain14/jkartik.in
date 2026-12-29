import type { APIRoute } from 'astro';
import { getPosts, getProjects, getServices } from '../lib/content';
import { pages } from '../data/site';
import { showcase } from '../data/showcase';

// [group, title, note, href, extra words]: loaded only when search is first opened.
export const GET: APIRoute = async () => {
  const rows = [
    ...pages.map((p) => ['Pages', p.label, p.note, p.href, '']),
    ...(await getServices()).map((s) => ['Pages', s.data.short, s.data.note, `/hire/${s.id}/`, [s.data.title, s.data.lead, s.data.type].join(' ')]),
    ...(await getProjects()).map((p) => ['Projects', p.data.title, p.data.tag, `/projects/${p.id}/`, [p.data.description, ...p.data.stack].join(' ')]),
    ...(await getPosts()).map((p) => ['Writing', p.data.title, p.data.tag, `/blog/${p.id}/`, p.data.description]),
    ...showcase.map((s) => ['Client work', s.name, s.client, `/hire/#w-${s.slug}`, [s.summary, ...s.stack].join(' ')]),
  ];
  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json' } });
};
