// Compiles the résumés and the portfolio with tectonic, checks them, and only then replaces the PDFs:
//
//   resume/Kartik_Resume.tex      -> public/Kartik_Resume.pdf   (the general résumé; this address never changes)
//   resume/roles/<Name>.tex       -> public/resume/<Name>.pdf   (one per kind of role, listed on /resume/)
//   resume/portfolio/<Name>.tex   -> public/resume/<Name>.pdf   (the long version)
//   resume/variants/<Name>.tex    -> resume/variants/<Name>.pdf (tailored to one job; private, ignored by git)
//
// The text a parser reads from each public résumé goes to resume/text/<Name>.txt.
//
//   npm run resume               all of them
//   npm run resume -- AI         only the ones whose name contains "AI"
//
// Needs tectonic and poppler. A résumé that fails to compile or fails a check is reported and its old PDF stays.
// This runs on your own machine. The server build uses the PDFs kept in the project.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const run = promisify(execFile);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const filter = process.argv[2] ?? '';
const rel = (p) => p.slice(root.length + 1);

const texIn = (dir, to, extra = {}) => {
  const abs = join(root, dir);
  if (!existsSync(abs)) return [];
  return readdirSync(abs).filter((f) => f.endsWith('.tex')).map((f) => ({ tex: join(abs, f), pdf: join(root, to, f.replace(/\.tex$/, '.pdf')), ...extra }));
};
const jobs = [
  { tex: join(root, 'resume/Kartik_Resume.tex'), pdf: join(root, 'public/Kartik_Resume.pdf'), text: true },
  ...texIn('resume/roles', 'public/resume', { text: true }),
  ...texIn('resume/variants', 'resume/variants', { own: true }),
  ...texIn('resume/portfolio', 'public/resume', { long: true }),
].filter((j) => existsSync(j.tex) && basename(j.tex).includes(filter));

if (!jobs.length) {
  console.log(`[resume] no résumé matches "${filter}".`);
  process.exit(1);
}
for (const [tool, flag] of [['tectonic', '--version'], ['pdftotext', '-v'], ['pdffonts', '-v'], ['pdfinfo', '-v']]) {
  try { execFileSync(tool, [flag], { stdio: 'ignore' }); } catch {
    console.warn(`[resume] ${tool} is not installed, so the PDFs stay as they are.`);
    process.exit(1);
  }
}

/** What is wrong with a finished PDF. Empty when it is fit to publish. */
async function problems(job, pdf, log) {
  const [{ stdout: info }, { stdout: fonts }, { stdout: raw }] = await Promise.all([run('pdfinfo', [pdf]), run('pdffonts', [pdf]), run('pdftotext', ['-enc', 'UTF-8', pdf, '-'], { maxBuffer: 16e6 })]);
  const text = raw.replaceAll('\f', '');
  const lines = text.split('\n').map((l) => l.trim());
  const found = [];
  const say = (bad, message) => { if (bad) found.push(message); };
  // a phone number belongs only in a private copy for one application
  say(!job.own && /\+\d{2}[ -]?\d|\d([ ().-]?\d){9}/.test(text), 'contains a phone number');
  if (job.long) return { found, text };
  const pages = info.match(/^Pages:\s+(\d+)/m)?.[1];
  say(pages !== '1', `${pages} pages`);
  say(/Overfull/.test(log), 'text runs past the margin');
  say(/Missing character/.test(log), 'a character is missing from the font, so it was dropped');
  say(fonts.trim().split('\n').slice(2).some((l) => { const c = l.trim().split(/\s+/); return c.at(-5) !== 'yes' || c.at(-3) !== 'yes'; }), 'a font is not embedded or cannot be copied as text');
  say(/[\uFB00-\uFB06\uFFFD\uE000-\uF8FF\u200B]/.test(text), 'characters that copy badly');
  for (const h of ['EDUCATION', 'EXPERIENCE', 'PROJECTS', 'SKILLS']) say(!lines.includes(h), `heading ${h} is not read as its own line`);
  say(!text.includes('contact@jkartik.in'), 'the email address is not in the text');
  return { found, text };
}

mkdirSync(join(root, 'resume/text'), { recursive: true });
let failed = 0;
await Promise.all(jobs.map(async (job) => {
  const name = basename(job.tex, '.tex');
  const out = join(root, 'resume/.out', name);
  try {
    mkdirSync(out, { recursive: true });
    const { stdout, stderr } = await run('tectonic', ['--chatter', 'minimal', '--keep-logs', '--outdir', out, job.tex], { maxBuffer: 16e6 });
    const log = [stdout, stderr, existsSync(join(out, `${name}.log`)) ? readFileSync(join(out, `${name}.log`), 'utf8') : ''].join('\n');
    const built = join(out, `${name}.pdf`);
    const { found, text } = await problems(job, built, log);
    if (found.length) throw new Error(found.join('; '));
    mkdirSync(dirname(job.pdf), { recursive: true });
    copyFileSync(built, job.pdf);
    if (job.text) writeFileSync(join(root, 'resume/text', `${name}.txt`), text);
    console.log(`[resume] ${rel(job.pdf)}`);
  } catch (error) {
    failed++;
    const why = String(error.stderr || '').split('\n').filter((l) => l.startsWith('error')).slice(0, 3).join('\n         ') || error.message;
    console.warn(`[resume] FAILED ${rel(job.tex)}: ${why}\n         The old PDF stays.`);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
}));
process.exitCode = failed ? 1 : 0;

// the first-page pictures, sizes and dates on /resume/
await import('./resume-previews.mjs');
