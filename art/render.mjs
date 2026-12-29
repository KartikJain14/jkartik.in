// node art/render.mjs [names…]   draws art/scenes/NAME.mjs into public/art/NAME.png (all of them without a name)
// A preview as the site shows it, small and large, goes to $ART_PREVIEW/NAME.png when that is set.
import { readdirSync, mkdirSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
import sharp from 'sharp'; import { look, dots, W, H } from './kit.mjs';
const here = dirname(fileURLToPath(import.meta.url)), out = join(here, '../public/art'); mkdirSync(out, { recursive: true });
const names = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(join(here, 'scenes')).map((f) => f.replace(/\.mjs$/, ''));
for (const name of names) {
  const scene = (await import(`./scenes/${name}.mjs`)).default, from = Date.now(), at = dots(look(scene), scene.lift);
  const rgba = Buffer.alloc(W * H * 4); for (let i = 0; i < W * H; i++) rgba[i * 4 + 3] = at[i] * 255;
  const mask = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).png({ palette: true, colours: 2, compressionLevel: 9, effort: 10 }).toFile(join(out, `${name}.png`));
  if (process.env.ART_PREVIEW) {
    const rgb = Buffer.alloc(W * H * 3); for (let i = 0; i < W * H; i++) rgb.set(at[i] ? [244, 244, 240] : [20, 22, 28], i * 3);
    const shown = (n, w, h) => sharp(rgb, { raw: { width: W, height: H, channels: 3 } }).extract({ left: (W - w) / 2, top: (H - h) / 2, width: w, height: h }).resize(w * n, h * n, { kernel: 'nearest' }).png().toBuffer();
    await sharp({ create: { width: 1310, height: 400, channels: 3, background: '#e4e1d8' } }).composite([{ input: await shown(1, 292, 180), left: 20, top: 20 }, { input: await shown(2, 480, 180), left: 332, top: 20 }]).png().toFile(join(process.env.ART_PREVIEW, `${name}.png`));
  }
  const lit = at.reduce((a, b) => a + b, 0); console.log(`${name}: ${mask.size} bytes, ${(lit / (W * H) * 100).toFixed(1)}% dots, ${((Date.now() - from) / 1000).toFixed(1)} s`);
}
