// The portrait on the cover of the portfolio PDF: the homepage's photo printed as dots in one ink, the same way
// src/scripts/hero.ts does it. The result is kept in the project; run this again only when the photo changes, after a
// build (scripts/dither.mjs makes the grey copy it reads):
//   node scripts/portfolio-portrait.mjs
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const W = 260, H = 372, SCALE = 4;              // dots across and down, and pixels per dot
const INK = [0x14, 0x16, 0x1c];
const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((n) => (n + 0.5) / 64);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const data = await sharp(resolve(root, 'public/_d/portrait-tone.webp')).ensureAlpha().resize({ width: W, height: H, fit: 'cover', position: 'bottom' }).raw().toBuffer();
const light = Float32Array.from({ length: W * H + 2 * W + 2 }, (_, i) => (data[i * 4] ?? 0) / 255);
const dots = Buffer.alloc(W * H * 4);
for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
  let ink;
  if (data[i * 4 + 3] < 128) ink = 0.03 + 0.24 * smooth(0.2, 0.85, Math.hypot((x / W - 0.5) * 1.1, y / H - 0.3)) > BAYER[(y & 7) * 8 + (x & 7)];
  else {
    const lit = light[i] > 0.5 ? 1 : 0, rest = (light[i] - lit) / 8;
    ink = !lit;
    if (x < W - 1) { light[i + 1] += rest; light[i + W + 1] += rest; }
    if (x < W - 2) light[i + 2] += rest;
    if (x) light[i + W - 1] += rest;
    light[i + W] += rest; light[i + 2 * W] += rest;
  }
  dots.set([...INK, ink ? 255 : 0], i * 4);
}
await sharp(dots, { raw: { width: W, height: H, channels: 4 } }).resize({ width: W * SCALE, kernel: 'nearest' }).png({ palette: true, colours: 2, compressionLevel: 9 }).toFile(resolve(root, 'resume/portfolio/portrait.png'));
