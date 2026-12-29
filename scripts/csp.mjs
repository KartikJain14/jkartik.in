// The security policy (CSP) every page is sent with. Runs after every build and writes it as nginx settings.
// Scripts: only this site's own files, the counter, and the inline scripts that are in the pages right now, each by its hash.
// Something new from another address (a video, a picture, a script) has to be added here first, or browsers block it.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const STATS = 'https://stats.jkartik.in';
const VIDEO = 'https://www.youtube.com https://www.youtube-nocookie.com'; // the only frames an article may hold, see the article template
// for everything that isn't a page: files are only told who may frame them
const basic = `base-uri 'self'; object-src 'none'; frame-ancestors 'self' ${STATS}`; // Umami shows a page in a frame to draw its heatmaps on it

export const writeCsp = (dir) => {
  const hashes = new Set();
  for (const name of readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.html'))) {
    const html = readFileSync(join(dir, name), 'utf8');
    for (const [, attrs, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (/\ssrc=/.test(attrs) || /type="application\/(ld\+)?json"/.test(attrs)) continue; // files and plain data need no hash
      hashes.add(`'sha256-${createHash('sha256').update(code).digest('base64')}'`);
    }
    const handler = html.replace(/<(script|style|pre)\b[\s\S]*?<\/\1>/g, '').match(/<[a-z][^>]*\s(on[a-z]+)="|(?:href|src|action)="(javascript:)/);
    if (handler) throw new Error(`${name}: ${handler[1] ?? handler[2]} in the HTML would be blocked. Put it in a script.`);
    for (const [, tag, host] of html.replace(/<(script|pre)\b[^>]*>[\s\S]*?<\/\1>/g, (m) => m.slice(0, m.indexOf('>') + 1)).matchAll(/<(img|source|video|audio|iframe|embed|script)\b[^>]*?\ssrc="(https?:\/\/[^/"]+)/g)) {
      if (!(tag === 'iframe' ? VIDEO : tag === 'script' ? STATS : '').split(' ').includes(host)) throw new Error(`${name}: <${tag}> from ${host} would be blocked. Keep the file on this site, or allow the address in scripts/csp.mjs.`);
    }
  }
  // one hash per different inline script. Many of them would mean a page writes its own, which belongs in a file
  if (hashes.size > 8) throw new Error(`${hashes.size} different inline scripts: move them into files.`);
  const page = [
    `default-src 'none'`,
    `script-src 'self' ${STATS} ${[...hashes].sort().join(' ')}`,
    `style-src 'self' 'unsafe-inline'`, // the styles travel inside each page
    `img-src 'self' data: blob:`,
    `font-src 'self'`,
    `media-src 'self'`,
    `connect-src 'self' ${STATS}`,
    `worker-src 'self' blob:`, // Umami's recorder packs replays in one
    `manifest-src 'self'`,
    `frame-src 'self' ${VIDEO}`,
    `form-action 'self'`,
    basic,
  ].join('; ');
  // by address and not by type: a "not modified" answer names no type, and browsers take the policy over from it
  writeFileSync(join(dir, '.csp.conf'), `# written by scripts/csp.mjs\nmap $uri $csp {\n    default "${basic}";\n    ~\\.html$ "${page}";\n}\n`);
  return hashes.size;
};
