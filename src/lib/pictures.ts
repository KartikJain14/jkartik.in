// What the reading elements need to know about a picture: its size, and whether it is a drawing, one ink on
// the page's paper (art/diagrams.mjs; .fig.drawn in styles/prose.css swaps light and dark in the dark theme), or a photo.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { imageSize } from './image-size.mjs';

const onDisk = (path: string) => existsSync(join(process.cwd(), 'public', path));

/** The smaller copies scripts/dither.mjs made of a picture, for `srcset`. Give the image `sizes` along with it. */
export const srcsetFor = (src?: string): string | undefined => {
  const full = src && imageSize(src);
  if (!full) return undefined;
  const copy = (n: number) => `/_d/${src.replace(/^\//, '').replace(/[/.]/g, '-')}-${n}.webp`;
  const small = [240, 480, 800].filter((n) => n < full.width && onDisk(copy(n))).map((n) => `${copy(n)} ${n}w`);
  const own = onDisk(copy(full.width)) ? copy(full.width) : src;
  return small.length || own !== src ? [...small, `${own} ${full.width}w`].join(', ') : undefined;
};

/** How wide a picture is shown, for `sizes`. Screens with three dots per pixel get a picture for about two: nobody
 *  sees the difference, and it is half the download. */
export const sizesFor = (sizes: string): string =>
  sizes.split(/,\s*/).flatMap((part) => {
    const [, when, width] = part.match(/^(\([^)]*\))\s+(.+)$/) ?? [, '', part];
    return [`${when ? `${when} and ` : ''}(min-resolution: 2.5dppx) calc(${width} * 0.7)`, part];
  }).join(', ');

export interface Picture { width: number; height: number; drawn: boolean; srcset?: string; sizes?: string }
const known = new Map<string, Promise<Picture | null>>();

const inspect = async (src: string): Promise<Picture | null> => {
  const file = join(process.cwd(), 'public', src);
  if (!existsSync(file)) return null;
  const meta = imageSize(src) ?? (await sharp(file).metadata());
  const size = { width: meta.width!, height: meta.height! };
  let drawn = false;
  if (/\.(png|svg)$/i.test(src)) {
    // the drawings all sit on the paper colour: look at the four corners
    const at = ([left, top]: number[]) => sharp(file).extract({ left, top, width: 1, height: 1 }).flatten({ background: '#fff' }).toColourspace('srgb').raw().toBuffer();
    const [w, h] = [size.width - 3, size.height - 3];
    drawn = (await Promise.all([[2, 2], [w, 2], [2, h], [w, h]].map(at))).every(([r, g, b]) => Math.abs(r - 228) < 4 && Math.abs(g - 225) < 4 && Math.abs(b - 216) < 4);
  }
  const srcset = drawn ? undefined : srcsetFor(src);
  // as styles/prose.css shows them: small ones at their own size, wide ones as wide as the page allows
  const sizes = srcset && sizesFor(size.width < 760 ? `(max-width: 760px) 80vw, ${size.width}px` : '(max-width: 760px) 92vw, (max-width: 1800px) 57vw, 1012px');
  return { ...size, drawn, srcset, sizes };
};

export const pictureOf = (src: string) => {
  if (!known.has(src)) known.set(src, inspect(src));
  return known.get(src)!;
};
