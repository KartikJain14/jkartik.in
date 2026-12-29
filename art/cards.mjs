// node art/cards.mjs [names…]   draws the picture that goes along when a project or article is shared, 1200 × 630:
//   public/projects/NAME.png and public/og/blog-NAME.png
// Its title, and next to it the real screenshot or photo the site shows for it, or its object from art/scenes/.
// Run it after adding a post or project, or changing a title. (/, /hire/ and its pages: scripts/og.mjs.)
import { existsSync, readFileSync, readdirSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
import sharp from 'sharp'; import { chromium, fonts, shell } from './diagrams.mjs'; import { dots, look } from './kit.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), pub = join(root, 'public');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// the same lists the pages use
const home = readFileSync(join(root, 'src/data/home.ts'), 'utf8'), list = (name) => new Function(`return ${home.split(`export const ${name}`)[1].match(/=\s*(\{[\s\S]*?\n\})/)[1]}`)();
const photos = list('projectPhotos'), phones = list('projectPhones');
const entries = ['projects', 'blog'].flatMap((kind) => readdirSync(join(root, 'src/content', kind)).filter((f) => /^[^_].*\.md$/.test(f)).map((f) => {
  const name = f.slice(0, -3), head = readFileSync(join(root, 'src/content', kind, f), 'utf8').split(/^---$/m)[1], get = (k) => head.match(new RegExp(`^${k}:\\s*"?(.+?)"?\\s*$`, 'm'))?.[1];
  return { kind, name, title: get('title'), draft: get('draft') === 'true', cover: get('cover'), photo: kind === 'projects' ? get('photo') ?? photos[name] : undefined, phones: kind === 'projects' ? phones[name] : undefined };
})).filter((e) => !e.draft && (process.argv.length < 3 || process.argv.slice(2).includes(e.name)));

const jpg = async (src, width) => `data:image/png;base64,${(await sharp(join(pub, src)).resize({ width }).png().toBuffer()).toString('base64')}`;
/** the object again, as large as the panel allows: 3 px per dot */
const PW = 196, PH = 210;
const object = async (name) => {
  const scene = (await import(`./scenes/${name}.mjs`)).default, box = { x0: 9, x1: -9, y0: 9, y1: -9 };
  look(scene, 480, 180, 1, box);
  const half = Math.max((box.x1 - box.x0) / 2, 0.01), tall = Math.max((box.y1 - box.y0) / 2, 0.01), zoom = Math.min(0.84 * (PW / PH) / Math.max(Math.abs(box.x0), Math.abs(box.x1), half), 0.74 / Math.max(Math.abs(box.y0), Math.abs(box.y1), tall));
  const at = dots(look(scene, PW, PH, zoom), scene.lift, PW, PH), rgb = Buffer.alloc(PW * PH * 3);
  for (let i = 0; i < PW * PH; i++) rgb.set(at[i] ? [244, 244, 240] : [20, 22, 28], i * 3);
  return `data:image/png;base64,${(await sharp(rgb, { raw: { width: PW, height: PH, channels: 3 } }).resize(PW * 3, PH * 3, { kernel: 'nearest' }).png().toBuffer()).toString('base64')}`;
};
const css = `${fonts}
* { box-sizing: border-box; margin: 0; } body { width: 1200px; height: 630px; overflow: hidden; background: #e4e1d8; color: #14161c; position: relative; }
h1 { position: absolute; left: 56px; top: 44px; font: 400 100px/0.98 Redaction; letter-spacing: -0.02em; text-wrap: balance; overflow-wrap: normal; }
.side h1 { width: 500px; } .top h1 { width: 1088px; }
.at { position: absolute; left: 56px; bottom: 40px; font: 26px/1.2 'Departure Mono'; color: #f4f4f0; background: #14161c; padding: 6px 14px 9px; }
.panel { position: absolute; right: 0; top: 0; width: ${PW * 3}px; height: 630px; background: #14161c; } .panel img { display: block; }
.phones { display: flex; gap: 32px; justify-content: center; } .phones img { width: 236px; height: auto; margin-top: 70px; border: 4px solid #3a3f4c; } .phones img + img { margin-top: 150px; }
.shot { position: absolute; right: 0; bottom: 0; width: 690px; height: 366px; border: 10px solid #14161c; border-width: 10px 0 0 10px; overflow: hidden; } .shot img { width: 100%; height: 100%; object-fit: cover; object-position: 0 0; display: block; }`;

const browser = await chromium.launch({ executablePath: shell });
const draw = async (e) => {
  const cover = e.cover?.startsWith('/art/') ? null : e.cover, real = e.phones ? null : e.photo ?? cover;
  const picture = e.phones?.length > 1 ? `<div class="panel phones">${(await Promise.all(e.phones.map((p) => jpg(p, 472)))).map((s) => `<img src="${s}">`).join('')}</div>`
    : e.photo ?? cover ? `<div class="shot"><img src="${await jpg(e.photo ?? cover, 1380)}"></div>`
    : e.cover && existsSync(join(root, 'art/scenes', e.cover.slice(5).replace(/\.png$/, '.mjs'))) ? `<div class="panel"><img src="${await object(e.cover.slice(5, -4))}" width="${PW * 3}" height="630"></div>` : '';
  const side = picture.includes('class="panel'), page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>${css}</style><body class="${side ? 'side' : 'top'}"><h1>${esc(e.title).replace(/([-–])/g, '$1<wbr>')}</h1>${picture}<span class="at">jkartik.in/${e.kind}</span>`);
  // the largest type that fits: beside the panel, or in the space above the picture
  const size = await page.evaluate(async (room) => { await document.fonts.ready; const h = document.querySelector('h1'); let n = 132; const wide = h.clientWidth; for (; n > 40; n -= 2) { h.style.fontSize = `${n}px`; if (h.scrollWidth <= wide && h.offsetHeight <= room) break; } return n; }, side ? 440 : picture ? 206 : 440);
  const file = join(pub, e.kind === 'projects' ? `projects/${e.name}.png` : `og/blog-${e.name}.png`);
  const out = await sharp(await page.screenshot()).png({ palette: true, quality: 90, effort: 9 }).toFile(file);
  console.log(`${file.slice(pub.length)}  ${(out.size / 1024).toFixed(0)} kB, title ${size} px`); await page.close();
};
const queue = [...entries]; await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await draw(queue.shift()); }));
await browser.close();
