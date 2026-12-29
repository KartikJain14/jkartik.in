// A page's scripts import smaller ones, which the browser only discovers after it has read the first: one more round
// trip each time. This names all of them in the page's head, so they are fetched together. Runs after every build.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, posix } from 'node:path';

export const preloadModules = (dir) => {
  const imports = new Map();
  const needs = (file) => {
    if (!imports.has(file)) {
      imports.set(file, []);
      const code = readFileSync(join(dir, file), 'utf8');
      imports.set(file, [...code.matchAll(/(?:\bfrom|\bimport)\s*["'](\.\.?\/[^"']+\.js)["']/g)].map((m) => posix.join(posix.dirname(file), m[1])));
    }
    return imports.get(file);
  };
  let pages = 0;
  for (const name of readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.html'))) {
    const path = join(dir, name), html = readFileSync(path, 'utf8');
    const own = [...html.matchAll(/<script type="module" src="(\/[^"]+\.js)"/g)].map((m) => m[1]);
    const all = new Set(own);
    for (const file of all) for (const next of needs(file)) all.add(next);
    const extra = [...all].filter((f) => !own.includes(f));
    if (!extra.length) continue;
    writeFileSync(path, html.replace('</head>', () => `${extra.map((f) => `<link rel="modulepreload" href="${f}">`).join('')}</head>`));
    pages++;
  }
  return pages;
};
