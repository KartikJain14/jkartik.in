// Turns images into one-ink "plates": tiny 1-bit PNGs used as CSS masks, so every plate is printed in
// whatever --accent is in the current theme. Runs before dev and build; unchanged images are skipped.
//
// Which images get a plate is derived from the content, never listed by hand: every `cover:` in
// src/content, plus the hire screenshots, the photos of me and the few in public/ used on the homepage.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');
const out = join(pub, '_d');
const self = statSync(fileURLToPath(import.meta.url)).mtimeMs;

const BAYER = [
  [0, 32, 8, 40, 2, 34, 10, 42], [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38], [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41], [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37], [63, 31, 55, 23, 61, 29, 53, 21],
];
const level = (x, y) => (BAYER[y & 7][x & 7] + 0.5) / 64;

export const plateName = (src) => src.replace(/^\//, '').replace(/[/.]/g, '-') + '.png';

const writeMask = async (file, width, height, on, scale = 1) => {
  const rgba = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (on(x, y)) rgba[(y * width + x) * 4 + 3] = 255;
  let image = sharp(rgba, { raw: { width, height, channels: 4 } });
  if (scale > 1) image = image.resize(width * scale, height * scale, { kernel: 'nearest' });
  mkdirSync(dirname(file), { recursive: true });
  await image.png({ palette: true, colours: 2, dither: 0, compressionLevel: 9 }).toFile(file);
};

const covers = ['blog', 'projects'].flatMap((name) => {
  const dir = join(root, 'src/content', name);
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map((f) => readFileSync(join(dir, f), 'utf8').match(/^cover:\s*["']?([^"'\s]+)/m)?.[1])
    .filter(Boolean);
});
const shots = readdirSync(join(pub, 'hire/shots')).filter((f) => f.endsWith('-desktop.webp')).map((f) => `/hire/shots/${f}`);
const photos = ['/projects/flap-nightfall.png', '/projects/flap-welcome.png', '/blog/mal4-cover.jpg', '/blog/concession-form.jpg', '/projects/taqneeq-site.jpg'];
const sources = [...new Set([...covers, ...shots, ...photos])].filter((src) => !src.startsWith('/art/') && existsSync(join(pub, src)));

let made = 0;
const plate = async (src) => {
  const input = join(pub, src);
  const file = join(out, plateName(src));
  if (existsSync(file) && statSync(file).mtimeMs > Math.max(statSync(input).mtimeMs, self)) return;
  const { data, info } = await sharp(input)
    .resize({ width: 560, withoutEnlargement: false })
    .flatten({ background: '#ffffff' })
    .greyscale()
    .normalise({ lower: 1, upper: 99 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const at = (x, y) => data[(y * info.width + x) * info.channels] / 255;
  // opaque = ink. A light S-curve keeps flat areas clean instead of speckled.
  const curve = (v) => { const t = Math.min(1, Math.max(0, (v - 0.08) / 0.84)); return t * t * (3 - 2 * t); };
  await writeMask(file, info.width, info.height, (x, y) => curve(at(x, y)) < level(x, y));
  made++;
};

// Smaller copies of every screenshot and photo, so a card never loads (and never unpacks into memory) more of a
// picture than it shows. lib/content.ts lists them in `srcset`; the original stays the largest choice.
const COPIES = [240, 480, 800];
const copies = async (src) => {
  const input = join(pub, src), { width } = await sharp(input).metadata(), before = statSync(input);
  // a JPEG or PNG also gets a copy at its own size, when that is smaller as WebP
  const own = /\.webp$/.test(src) ? [] : [width];
  await Promise.all([...COPIES.filter((n) => n < width * 0.8), ...own].map(async (n) => {
    const file = join(out, plateName(src).replace(/\.png$/, `-${n}.webp`));
    if (existsSync(file) && statSync(file).mtimeMs > Math.max(before.mtimeMs, self)) return;
    const copy = await sharp(input).resize({ width: n }).webp({ quality: 78, effort: 5 }).toBuffer();
    if (copy.length > before.size * 0.9) { rmSync(file, { force: true }); return; }
    writeFileSync(file, copy);
    made++;
  }));
};
const pictures = [...new Set([
  ...readdirSync(join(pub, 'hire/shots')).filter((f) => f.endsWith('.webp')).map((f) => `/hire/shots/${f}`),
  ...readdirSync(join(pub, 'projects')).filter((f) => /\.(webp|jpe?g)$/.test(f)).map((f) => `/projects/${f}`),
  ...readdirSync(join(pub, 'blog')).filter((f) => /\.(webp|jpe?g)$/.test(f)).map((f) => `/blog/${f}`),
  ...sources.filter((f) => /\.(webp|jpe?g)$/.test(f)), ...photos, '/me/previous.webp',
])].filter((src) => existsSync(join(pub, src)));

mkdirSync(out, { recursive: true });
// two edges for the pixel wipe: 8 columns of 8px cells, 40 rows from solid to nothing (and back)
const ROWS = 40;
await Promise.all([
  writeMask(join(out, 'edge-out.png'), 8, ROWS, (x, y) => 1 - (y + 0.5) / ROWS > level(x, y), 8),
  writeMask(join(out, 'edge-in.png'), 8, ROWS, (x, y) => (y + 0.5) / ROWS > level(x, y), 8),
  ...sources.map(plate),
  ...pictures.map(copies),
]);
// The two hero portraits: "build" is the studio photo, "break" the one from a festival. Each gives a colour photo,
// shown near the pointer, and a grey copy that scripts/hero.ts prints from, with everything behind the person
// transparent. Both crops put the head in the same place at the same size, so one can turn into the other.
//   crop     the part of the photo that is used, in its own pixels (640 : 741)
//   outline  the person, traced by hand, when the backdrop is too busy to be found by itself; it is also blurred then
//   tone     [darkest, range, curve]: how light the print comes out
const PORTRAITS = [
  { name: 'portrait', file: 'studio.jpg', crop: { left: 463, top: 0, width: 640, height: 741 }, tone: [0.05, 0.75, 0.9] },
  { name: 'portrait-break', file: 'festival.jpg', crop: { left: 37, top: 163, width: 977, height: 1131 }, tone: [0.03, 0.84, 0.72],
    outline: '195,1387 170,1330 140,1270 122,1200 110,1100 108,1030 120,975 150,935 200,895 280,845 340,812 362,795 366,770 385,752 401,742 401,700 392,662 378,648 362,635 350,610 338,570 332,545 340,533 337,518 325,490 312,455 308,420 317,385 333,350 350,320 365,296 390,280 420,264 455,255 500,250 545,252 588,264 622,288 645,318 668,350 695,378 714,402 726,430 735,465 726,492 708,520 700,530 700,560 690,600 678,632 660,640 652,652 640,690 634,742 650,752 670,775 675,793 700,805 760,842 830,880 886,914 920,945 938,990 948,1050 950,1120 943,1200 931,1280 912,1340 890,1387' },
];
const N = [640, 741];
const portrait = async ({ name, file, crop, tone: [lo, span, curve], outline }) => {
  const input = join(root, 'photos', file), colour = join(out, `${name}.webp`), print = join(out, `${name}-tone.webp`);
  if (existsSync(print) && existsSync(colour) && Math.min(statSync(print).mtimeMs, statSync(colour).mtimeMs) > Math.max(self, statSync(input).mtimeMs)) return;
  const [n, m] = N, { width: W, height: H } = await sharp(input).metadata();
  let photo = await sharp(input).removeAlpha().png().toBuffer();
  const person = new Uint8Array(n * m).fill(255);
  if (outline) {
    const shape = (soft) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%"/><polygon points="${outline}" fill="#fff"/></svg>`)).blur(soft).toColourspace('b-w').extractChannel(0).png().toBuffer();
    // the crowd and the lights behind are thrown out of focus, without the person bleeding into them
    const hole = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><polygon points="${outline}" stroke="#000" stroke-width="16"/></svg>`);
    const blurred = async (from) => sharp(await sharp(from).composite([{ input: hole }]).png().toBuffer()).blur(14).removeAlpha().raw().toBuffer();
    const [seen, weight] = await Promise.all([photo, await sharp({ create: { width: W, height: H, channels: 3, background: '#fff' } }).png().toBuffer()].map(blurred));
    const behind = Buffer.alloc(W * H * 3);
    for (let i = 0; i < behind.length; i++) behind[i] = Math.min(255, (seen[i] / Math.max(1, weight[i])) * 255);
    const front = await sharp(photo).joinChannel(await shape(2)).png().toBuffer();
    photo = await sharp(behind, { raw: { width: W, height: H, channels: 3 } }).composite([{ input: front }]).png().toBuffer();
    const cut = await sharp(await shape(1)).extract(crop).resize(n, m, { fit: 'fill' }).greyscale().raw().toBuffer({ resolveWithObject: true });
    for (let i = 0; i < n * m; i++) person[i] = cut.data[i * cut.info.channels] > 127 ? 255 : 0;
  } else {
    // a plain backdrop: everything pale and grey that can be reached from the edges
    const rgb = await sharp(photo).extract(crop).resize(n, m, { fit: 'fill' }).raw().toBuffer();
    const wall = (i) => { const [r, g, b] = [rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]], shade = i % n < 64; return Math.min(r, g, b) > (shade ? 80 : 118) && Math.max(r, g, b) - Math.min(r, g, b) < (shade ? 60 : 34); };
    const queue = [];
    const visit = (x, y) => { const i = y * n + x; if (x >= 0 && y >= 0 && x < n && y < m && person[i] && wall(i)) { person[i] = 0; queue.push(i); } };
    for (let i = 0; i < n; i++) { visit(i, 0); visit(i, m - 1); }
    for (let i = 0; i < m; i++) { visit(0, i); visit(n - 1, i); }
    while (queue.length) { const i = queue.pop(), x = i % n, y = (i / n) | 0; visit(x + 1, y); visit(x - 1, y); visit(x, y + 1); visit(x, y - 1); }
  }
  const framed = () => sharp(photo).extract(crop);
  await framed().resize({ width: 960, withoutEnlargement: true }).webp({ quality: 80 }).toFile(colour);
  // skin stays a middle tone. Detail is added in proportion to how bright a place is, so that hair and cloth keep
  // theirs as well as eyes and glasses do.
  const [g, fine, mid, wide] = await Promise.all([0, 2, 8, 30].map(async (soft) => {
    let im = framed().resize(n, m, { fit: 'fill' }).greyscale();
    if (soft) im = sharp(await im.png().toBuffer()).blur(soft).greyscale();
    const { data, info } = await im.raw().toBuffer({ resolveWithObject: true });
    return (i) => data[i * info.channels] / 255;
  }));
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const rgba = Buffer.alloc(n * m * 4);
  for (let i = 0; i < n * m; i++) {
    const v = clamp((g(i) - lo) / span) ** curve + 0.5 * (g(i) - fine(i)) / (mid(i) + 0.1) + 0.22 * (g(i) - mid(i)) / (wide(i) + 0.12);
    rgba.fill(Math.round(255 * clamp(v)), i * 4, i * 4 + 3); rgba[i * 4 + 3] = person[i];
  }
  await sharp(rgba, { raw: { width: n, height: m, channels: 4 } }).webp({ quality: 82 }).toFile(print);
};
await Promise.all(PORTRAITS.map(portrait));

console.log(`Plates: ${sources.length} images, ${made} regenerated.`);
