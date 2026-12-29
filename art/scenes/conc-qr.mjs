// conc-qr, check-in for a conference: a badge on a lanyard; the fourth corner of its code is a tick. The pattern is made up, no scanner reads it.
import { rect, slab, rod, abs, min, max, turn, floor } from '../kit.mjs';
const CODE = ['......##......', '.......#......', '......#.......', '......##......', '.......#......', '..............', '##.##..#.#.##.', '.#..##.#......', '............##', '...........###', '......##..###.', '......######..', '.......####...', '........##....'];
const N = CODE.length, S = 0.62;
const place = (x, y, z) => { const [b, c] = turn(y, z, -10); return [x + 0.45, b, c]; };
// the two straps: up out of the clip, over, and down into a loop on the floor
const curve = (p) => { const out = []; for (let i = 0; i < p.length - 1; i++) { const [a, b, c, d] = [p[i - 1] || p[i], p[i], p[i + 1], p[i + 2] || p[i + 1]]; for (let k = 0; k < 6; k++) { const t = k / 6; out.push([0, 1, 2].map((n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3))); } } return [...out, p.at(-1)]; };
const STRAP = curve([[-0.45, 1.78, -0.3], [-0.2, 2.05, -0.36], [0.2, 1.8, -0.4], [0.5, 1.05, -0.35], [0.75, 0.3, -0.15], [1.05, 0.05, 0.25], [1.45, 0.05, 0.2], [1.55, 0.05, -0.2], [1.15, 0.05, -0.5], [0.75, 0.35, -0.6], [0.5, 1.15, -0.65], [0.1, 1.75, -0.6], [-0.25, 1.95, -0.45], [-0.45, 1.78, -0.3]]);
export default {
  dist: (x, y, z) => {
    const [u, v, w] = place(x, y, z);
    const card = slab(rect(u, v - 0.84, 0.76, 0.84, 0.1), w, 0.045, 0.015), clip = slab(rect(u, v - 1.67, 0.09, 0.17, 0.04), w - 0.03, 0.06, 0.02);
    let strap = 9; if (x > -0.7) for (let i = 1; i < STRAP.length; i++) strap = min(strap, rod(x, y, z, STRAP[i - 1], STRAP[i], 0.05));
    return min(card, clip, strap) * 0.8;
  },
  shade: () => 0.97,
  glow: (x, y, z) => {
    const [u, v, w] = place(x, y, z), i = (u + S) / (2 * S) * N, j = (0.14 + 2 * S - v) / (2 * S) * N;
    if (w < 0.02 || w > 0.05) return 0;
    if (rect(u, v - 1.54, 0.2, 0.035, 0.03) < 0) return -1; // the slot the clip goes through
    const eye = (a, b) => { const q = max(abs(i - a), abs(j - b)); return q < 2.5 && (q > 1.7 || q < 1.1); };
    return CODE[floor(j)]?.[floor(i)] === '#' || eye(2.5, 2.5) || eye(11.5, 2.5) || eye(2.5, 11.5) ? -1 : 0;
  },
  from: [1.2, 1.9, 6], to: [0.17, 0.95, 0], fov: 27, key: [-2.2, 3, 5], gloss: 0.15,
};
