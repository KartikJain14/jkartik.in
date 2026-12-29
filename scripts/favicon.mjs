// Draws the tab icon (public/favicon.ico): my face, hair, glasses and a smile, in ink on newsprint. The drawings
// are in src/data/face.mjs, each scaled up by whole pixels so it stays sharp. Run it by hand after
// changing a drawing or the colours: node scripts/favicon.mjs
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { FACE, SMALL } from '../src/data/face.mjs';

const ink = [0x14, 0x16, 0x1c], ground = [0xe4, 0xe1, 0xd8];
const sizes = [16, 32, 64];
const pngs = await Promise.all([SMALL, FACE, FACE].map((drawing, i) => {
  const rows = drawing.trim().split('\n'), n = rows.length;
  const rgb = Buffer.from(rows.flatMap((row) => [...row].flatMap((c) => (c === '#' ? ink : ground))));
  return sharp(rgb, { raw: { width: n, height: n, channels: 3 } }).resize(sizes[i], sizes[i], { kernel: 'nearest' }).png().toBuffer();
}));
const head = Buffer.alloc(6 + 16 * pngs.length);
head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
let at = head.length;
pngs.forEach((png, i) => {
  const o = 6 + 16 * i, n = sizes[i];
  head[o] = n; head[o + 1] = n; head.writeUInt16LE(1, o + 4); head.writeUInt16LE(24, o + 6); head.writeUInt32LE(png.length, o + 8); head.writeUInt32LE(at, o + 12);
  at += png.length;
});
writeFileSync('public/favicon.ico', Buffer.concat([head, ...pngs]));
