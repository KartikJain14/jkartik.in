// node art/diagrams.mjs [names…]   prints art/diagrams/NAME.html into public/blog/NAME.png, and at phone width into
// NAME-m.png when the file says <meta name="phone">. Uses Playwright's own browser: npx playwright install chromium-headless-shell
import { readFileSync, readdirSync } from 'node:fs'; import { homedir } from 'node:os'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
import sharp from 'sharp';
const here = dirname(fileURLToPath(import.meta.url)), pub = join(here, '../public');
const load = async () => { for (const from of [here, join(here, '../../checks/x')]) try { return createRequire(join(from, 'x.js'))('playwright'); } catch {} throw new Error('Playwright is missing: npm i --no-save playwright'); };
export const { chromium } = await load();
const home = `${homedir()}/.cache/ms-playwright/`;
export const shell = readdirSync(home).filter((d) => d.startsWith('chromium_headless_shell-')).sort().reverse().map((d) => `${home}${d}/chrome-headless-shell-linux64/chrome-headless-shell`)[0];
const font = (family, file, more = '') => `@font-face { font-family: ${family}; src: url(data:font/woff2;base64,${readFileSync(join(pub, 'fonts', file)).toString('base64')}); ${more} }`;
export const fonts = [font('Redaction', 'redaction-latin-400-normal.woff2'), font("'Redaction 50'", 'redaction-50-latin-400-normal.woff2'), font('Newsreader', 'newsreader-latin-wght-normal.woff2', 'font-weight: 200 800;'), font('Newsreader', 'newsreader-latin-wght-italic.woff2', 'font-weight: 200 800; font-style: italic;'), font("'Departure Mono'", 'departure-mono-latin-400-normal.woff2')].join('\n');

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const all = readdirSync(join(here, 'diagrams')).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5)), names = process.argv.slice(2).length ? process.argv.slice(2) : all;
  const browser = await chromium.launch({ executablePath: shell });
  await Promise.all(names.map(async (name) => {
    const html = readFileSync(join(here, 'diagrams', `${name}.html`), 'utf8');
    for (const [end, width, scale] of [['', 1000, 2], ...(html.includes('<meta name="phone">') ? [['-m', 400, 3]] : [])]) {
      const page = await browser.newPage({ viewport: { width, height: 500 }, deviceScaleFactor: scale });
      await page.setContent(`<!doctype html><meta charset="utf-8"><style>${fonts}\n${readFileSync(join(here, 'diagrams.css'), 'utf8')}</style>${html}`);
      await page.evaluate(() => document.fonts.ready);
      const wide = await page.evaluate(() => [...document.querySelectorAll('main *')].filter((e) => e.getClientRects().length && (e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < -1)).map((e) => e.outerHTML.slice(0, 90)));
      const file = join(pub, 'blog', `${name}${end}.png`), shot = await page.locator('main').screenshot();
      const { width: w, height: h, size } = await sharp(shot).png({ palette: true, colours: 32, dither: 0, effort: 10 }).toFile(file);
      console.log(`${name}${end}: ${w} × ${h}, ${(size / 1024).toFixed(0)} kB${wide.length ? `  STICKS OUT: ${wide.join(' | ')}` : ''}`);
      await page.close();
    }
  }));
  await browser.close();
}
