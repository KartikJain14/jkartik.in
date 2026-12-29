// event-registration-platform, paid entry to a coding program: a big admission ticket for something with code in it, its stub half torn off at the door.
import { slab, rect, disc, cut, min, max, abs, sin, turn, decal, PI } from '../kit.mjs';
const front = await decal(`<rect width="220" height="160" fill="#fff"/><rect x="16" y="16" width="184" height="128" fill="none" stroke="#000" stroke-width="5"/>
  <g fill="none" stroke="#000" stroke-width="13" stroke-linecap="square" stroke-linejoin="miter"><path d="M76 52 46 80l30 28M140 52l30 28-30 28M120 44 96 116"/></g>`, 220, 160);
const stub = await decal(`<rect width="100" height="160" fill="#fff"/>${[[0, 7], [12, 4], [21, 10], [37, 4], [46, 8], [60, 4], [68, 10]].map(([y, h]) => `<rect x="26" y="${40 + y}" width="50" height="${h}"/>`).join('')}`, 100, 160);
const T = 0.05, wave = (y) => 0.035 * sin(y * PI * 2 / 0.2);
const bite = (d, x, y) => cut(d, disc(abs(x), abs(y) - 0.8, 0.2));
const place = (x, y, z) => { const [a, b] = turn(x, y - 1.2, 13); return [a, b, z]; };
const torn = (a, b, z) => { const [u, v] = turn(a - 0.62, b + 0.8, -9); const [w, q] = turn(u, z, -12); return [w, v - 0.8, q]; };
const main = ([a, b, z]) => slab(max(bite(rect(a + 0.5, b, 1.1, 0.8), a + 1.6, b), a - 0.58 - wave(b)), z, T, 0.012);
const end = ([u, v, q]) => slab(max(bite(rect(u - 0.45, v, 0.45, 0.8), u - 0.9, v), 0.02 + wave(v) - u), q, T, 0.012);
export default {
  dist: (x, y, z) => { const p = place(x, y, z); return min(main(p), end(torn(...p))) * 0.75; },
  shade: (x, y, z) => { const p = place(x, y, z), t = torn(...p); if (main(p) < end(t)) return p[2] > T - 0.01 ? 0.05 + 0.87 * front((p[0] + 1.6) / 2.2, (0.8 - p[1]) / 1.6) : 0.85; return t[2] > T - 0.01 ? 0.05 + 0.87 * stub(t[0] / 0.9, (0.8 - t[1]) / 1.6) : 0.85; },
  from: [-1.2, 2, 6], to: [0.1, 1.2, 0], fov: 29, key: [-2.5, 3.5, 5.5], lift: 1.06,
};
