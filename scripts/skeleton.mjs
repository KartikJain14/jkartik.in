// Draws the skeleton on /hire/ that bangs its sword on its shield: node scripts/skeleton.mjs → src/styles/skeleton.png
// One row of 24 × 24 dots per frame, one colour: the page gives it the colour of the other icons in that list, and a
// dot is as thick as their lines. An original drawing; nothing is taken from the clip that gave the idea.
import sharp from 'sharp';

const N = 24;
// o is drawn, x is cut out of whatever is behind, . is left alone
const art = (s) => s.trim().split('\n').map((r) => r.trim());
const SKULL = art(`
  .ooooooo.
  ooooooooo
  ooooooooo
  oxxoooxxo
  oxxoooxxo
  ooooxoooo
  .ooooooo.`);
const SHUT = art(`oxoxo`), OPEN = art(`
  xxxxx
  ooooo
  .ooo.`);
const BODY = art(`
  ...o...
  ooooooo
  ...o...
  .ooooo.
  ...o...
  .ooooo.
  ...o...
  ..ooo..
  .o...o.
  .o...o.
  .o...o.
  .o...o.`);
const SHIELD = art(`
  ..ooooo..
  .ooooooo.
  ooooxoooo
  oooxxxooo
  oooxxxooo
  ooooxoooo
  ooooxoooo
  .ooooooo.
  ..ooooo..`);
// each sword with the dot its hand holds
const SWORD = {
  up: [art(`
    .o.
    .o.
    .o.
    .o.
    .o.
    .o.
    .o.
    ooo
    .o.`), 1, 8],
  slant: [art(`
    ......o
    .....o.
    ....o..
    o..o...
    .oo....
    .oo....
    o..o...`), 1, 5],
  flat: [art(`
    ..o........
    ooooooooooo
    ..o........`), 0, 1],
};
const SPARKS = [null, art(`
  ...o..
  .o.o..
  .o...o
  ....o.
  ......
  ...ooo`), art(`
  ..o..
  ....o
  .....
  .....
  .....
  ....o`), art(`
  .....
  ....o
  .....
  .....
  .....
  .....`)];

/** skull: its corner. body: its corner. jaw: open or not. hand, sword: where and which. shield: its corner. spark: how far it has flown. */
const READY = { skull: [6, 3], body: [7, 11], hand: [2, 17], sword: 'up', shield: [14, 12] };
const BACK = { skull: [8, 1], body: [8, 11], hand: [2, 14], sword: 'up', shield: [14, 13], jaw: 1 };
const HIGH = { skull: [9, 1], body: [9, 11], hand: [3, 10], sword: 'up', shield: [13, 14], jaw: 1 };
const FALL = { skull: [9, 2], body: [8, 11], hand: [2, 11], sword: 'slant', shield: [12, 14] };
const HIT = { skull: [8, 3], body: [8, 11], hand: [3, 12], sword: 'flat', shield: [12, 14], spark: 1 };
const UP = { skull: [9, 1], body: [8, 11], hand: [2, 12], sword: 'slant', shield: [12, 13], spark: 2, jaw: 1 };
const HA = { skull: [6, 1], body: [7, 11], hand: [2, 16], sword: 'up', shield: [14, 11], jaw: 1 };
const HO = { skull: [6, 3], body: [7, 11], hand: [2, 17], sword: 'up', shield: [14, 12] };
const FRAMES = [READY, BACK, HIGH, HIGH, FALL, HIT, UP, { ...FALL, spark: 3 }, HIT, UP, { ...UP, spark: 3 }, HA, HO, HA, HO, READY];

const draw = (p) => {
  const g = new Uint8Array(N * N), set = (x, y, v) => { if (x >= 0 && y >= 0 && x < N && y < N) g[y * N + x] = v; };
  /** puts a part down with one empty dot around it, so it stands off what is behind */
  const put = (rows, x, y, gap = true) => {
    if (gap) rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(x + i + a, y + j + b, 0); }));
    rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') set(x + i, y + j, c === 'o' ? 1 : 0); }));
  };
  const line = (x0, y0, x1, y1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) set(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1); };
  const [bx, by] = p.body, [sx, sy] = p.skull, [hx, hy] = p.hand;
  put(BODY, bx, by, false);
  // the arm: shoulder, elbow, hand
  const ex = bx - 2, ey = Math.max(by + 3, Math.round((by + hy) / 2) + 1); line(bx, by + 1, ex, ey); line(ex, ey, hx, hy);
  put(SKULL, sx, sy); put(p.jaw ? OPEN : SHUT, sx + 2, sy + 7, false);
  put(SHIELD, ...p.shield);
  const [rows, ax, ay] = SWORD[p.sword]; put(rows, hx - ax, hy - ay); line(ex, ey, hx, hy);
  if (p.spark) put(SPARKS[p.spark], 18, 8 - p.spark);
  return g;
};

const out = Buffer.alloc(N * N * 4 * FRAMES.length);
FRAMES.forEach((f, i) => draw(f).forEach((v, k) => { if (v) out.set([0, 0, 0, 255], ((k / N | 0) * N * FRAMES.length + i * N + k % N) * 4); }));
await sharp(out, { raw: { width: N * FRAMES.length, height: N, channels: 4 } }).png({ palette: true, colours: 2, compressionLevel: 9 }).toFile(new URL('../src/styles/skeleton.png', import.meta.url).pathname);
console.log(FRAMES.length, 'frames');
