import type { APIRoute } from 'astro';

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  const url = (path: string) => new URL(path, site).href;

  return Response.json({
    linkset: [{
      anchor: url('/.well-known/search'),
      'service-desc': [{ href: url('/openapi.json'), type: 'application/json' }],
      'service-doc': [{ href: url('/.well-known/search-docs.md'), type: 'text/markdown' }],
      status: [{ href: url('/api/health'), type: 'application/json' }],
    }],
  }, { headers: { 'Content-Type': 'application/linkset+json' } });
};
