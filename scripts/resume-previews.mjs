// The first page of every résumé PDF as a picture (public/resume/previews/), plus what /resume/ says about each
// file: its size, its number of pages and the day it was made. Needs pdftoppm and pdfinfo (poppler) on the
// machine that runs it, so the result is kept in the project. A PDF that hasn't changed is skipped; without
// poppler the existing pictures stay as they are, and the build goes on.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');
const out = join(pub, 'resume/previews');
const listFile = join(root, 'src/data/resume-files.json');
const known = existsSync(listFile) ? JSON.parse(readFileSync(listFile, 'utf8')) : {};
mkdirSync(out, { recursive: true });

const pdfs = ['/Kartik_Resume.pdf', ...readdirSync(join(pub, 'resume')).filter((f) => f.endsWith('.pdf')).sort().map((f) => `/resume/${f}`)].filter((f) => existsSync(join(pub, f)));
// a card for the list; the general résumé, shown large at the top of the page, also gets a big one
const small = (preview) => preview.replace('.webp', '-460.webp');
const middle = (preview) => preview.replace('.webp', '-640.webp');
const tiny = (preview) => preview.replace('.webp', '-240.webp');
const LARGE = '/Kartik_Resume.pdf';
const list = {};
const old = [];
await Promise.all(pdfs.map(async (pdf) => {
  const file = join(pub, pdf);
  const hash = createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 16);
  const preview = `/resume/previews/${basename(pdf, '.pdf')}.webp`;
  if (known[pdf]?.hash === hash && [tiny(preview), small(preview), ...(pdf === LARGE ? [middle(preview), preview] : [])].every((f) => existsSync(join(pub, f)))) { list[pdf] = known[pdf]; return; }
  try {
    const page = execFileSync('pdftoppm', ['-r', '120', '-f', '1', '-l', '1', '-png', file], { maxBuffer: 64e6 });
    const info = execFileSync('pdfinfo', ['-isodates', file], { encoding: 'utf8' });
    const draw = (width, to) => sharp(page).resize({ width }).greyscale().webp({ quality: 66, effort: 6 }).toFile(join(pub, to));
    const [image] = await Promise.all([draw(460, small(preview)), draw(240, tiny(preview)), ...(pdf === LARGE ? [draw(640, middle(preview)), draw(920, preview)] : [])]);
    const made = info.match(/^CreationDate:\s+(\S+)/m)?.[1];
    list[pdf] = { hash, preview, width: image.width, height: image.height, pages: Number(info.match(/^Pages:\s+(\d+)/m)?.[1] ?? 1), updated: made && new Date(made).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }) };
    old.push(pdf);
  } catch (error) {
    console.warn(`[résumé pictures] ${pdf}: kept as it was (${error.code === 'ENOENT' ? 'pdftoppm is not installed' : error.message})`);
    if (known[pdf]) list[pdf] = known[pdf];
  }
}));
const sorted = Object.fromEntries(pdfs.filter((p) => list[p]).map((p) => [p, list[p]]));
if (JSON.stringify(sorted) !== JSON.stringify(known)) writeFileSync(listFile, JSON.stringify(sorted, null, 2) + '\n');
console.log(`Résumé pictures: ${pdfs.length} files, ${old.length} redrawn.`);
