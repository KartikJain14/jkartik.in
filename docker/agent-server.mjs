import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { formatSearchResults, SEARCH_QUERY_MAX_LENGTH, searchPortfolio } from '../src/lib/agent-search.mjs';
import { handleAgentProtocol } from './agent-protocols.mjs';

const indexPath = process.env.PORTFOLIO_AGENT_INDEX
  ?? fileURLToPath(new URL('../dist/.agent-content/index.json', import.meta.url));
const pages = JSON.parse(await readFile(indexPath, 'utf8'));
const byPath = new Map(pages.map((page) => [page.path, page]));
if (!byPath.has('/')) throw new Error('The portfolio search index is missing its homepage.');

const markdown = 'text/markdown';
const json = 'application/json';
const getOrHead = new Set(['GET', 'HEAD']);

function send(res, status, type, body, headers = {}) {
  res.writeHead(status, {
    'Content-Type': `${type}; charset=utf-8`,
    'Content-Length': Buffer.byteLength(body),
    ...headers,
  });
  res.end(body);
}

function prefers(accept, requestedType, defaultType) {
  const weights = new Map();
  for (const value of (accept ?? '').toLowerCase().split(',')) {
    const [type, ...parameters] = value.split(';').map((part) => part.trim());
    const quality = parameters.find((parameter) => /^q\s*=/.test(parameter));
    const weight = quality === undefined ? 1 : Number(quality.split('=')[1]);
    if (Number.isFinite(weight) && weight >= 0 && weight <= 1) weights.set(type, weight);
  }
  const requestedWeight = weights.get(requestedType) ?? 0;
  const defaultWeight = weights.get(defaultType)
    ?? weights.get(`${defaultType.split('/')[0]}/*`)
    ?? weights.get('*/*')
    ?? 0;
  return requestedWeight > 0 && requestedWeight >= defaultWeight;
}

function search(query) {
  return searchPortfolio(pages, query);
}

function handleSearch(req, res, url) {
  const headers = { 'Accept-Query': 'q', Vary: 'Accept', 'Cache-Control': 'no-store' };
  if (!getOrHead.has(req.method)) {
    return send(res, 405, markdown, '# Search results\n\nUse GET or HEAD.\n', { ...headers, Allow: 'GET, HEAD' });
  }

  const queries = url.searchParams.getAll('q');
  const query = queries[0] ?? '';
  const asJson = prefers(req.headers.accept, json, markdown);
  if (queries.length > 1 || [...query].length > SEARCH_QUERY_MAX_LENGTH) {
    const message = `Provide one q parameter with at most ${SEARCH_QUERY_MAX_LENGTH} characters.`;
    return asJson
      ? send(res, 400, json, JSON.stringify({ error: message }), headers)
      : send(res, 400, markdown, `# Search results\n\n${message}\n`, headers);
  }

  const results = search(query);
  return asJson
    ? send(res, 200, json, JSON.stringify({ results }), headers)
    : send(res, 200, markdown, formatSearchResults(results), headers);
}

async function handleRequest(req, res) {
  const url = new URL(req.url, 'http://localhost');
  if (await handleAgentProtocol(req, res, search)) return;
  if (url.pathname === '/.well-known/search') return handleSearch(req, res, url);
  if (url.pathname === '/api/health') {
    const headers = { 'Cache-Control': 'no-store' };
    return getOrHead.has(req.method)
      ? send(res, 200, json, '{"status":"ok"}', headers)
      : send(res, 405, json, '{"error":"Use GET or HEAD."}', { ...headers, Allow: 'GET, HEAD' });
  }

  const canonicalPath = url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/`;
  const page = byPath.get(canonicalPath);
  if (page && getOrHead.has(req.method) && prefers(req.headers.accept, markdown, 'text/html')) {
    if (url.pathname !== canonicalPath) {
      res.writeHead(301, { Location: canonicalPath + url.search });
      return res.end();
    }
    return send(res, 200, markdown, page.markdown);
  }

  // Let Nginx apply its usual file lookup and 404 handling to HTML and assets.
  res.writeHead(200, { 'X-Accel-Redirect': '@static_page' });
  res.end();
}

const server = createServer({ requestTimeout: 15_000, headersTimeout: 10_000 }, (req, res) => {
  handleRequest(req, res).catch((error) => {
    console.error('Portfolio agent request failed', error);
    if (res.headersSent) return res.destroy();
    send(res, 500, json, '{"error":"Internal server error."}');
  });
});

server.listen(Number(process.env.PORTFOLIO_AGENT_PORT ?? 3000), '127.0.0.1', () => {
  if (!process.argv.includes('--with-nginx')) return;

  const nginx = spawn('nginx', ['-g', 'daemon off;'], { stdio: 'inherit' });
  const stop = () => {
    nginx.kill('SIGQUIT');
    server.close();
  };
  for (const signal of ['SIGQUIT', 'SIGTERM', 'SIGINT']) process.once(signal, stop);
  nginx.once('error', (error) => {
    console.error('Could not start nginx', error);
    process.exitCode = 1;
    server.close();
  });
  nginx.once('exit', (code, signal) => {
    process.exitCode = code ?? Number(Boolean(signal));
    server.close();
  });
});
