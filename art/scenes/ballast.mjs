// ballast, decides every hour how much cash a bank keeps on hand: a safe whose dial is a clock, standing at two in the morning, coins beside it.
import { box, can, slab, cut, min, max, abs, hypot, turn, floor, clamp, decal } from '../kit.mjs';
const face = await decal(`<rect width="200" height="200" fill="#fff"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${i % 3 ? 94 : 91}" y="10" width="${i % 3 ? 12 : 18}" height="${i % 3 ? 14 : 30}" transform="rotate(${i * 30} 100 100)"/>`).join('')}
  <path d="M100 100V34M100 100 146 73" stroke="#000" stroke-width="15" stroke-linecap="round"/>`, 200, 200);
const R = 0.5, D = 0.7, spin = (x, z) => turn(x + 0.27, z + 0.1, 8);
const dial = (x, y) => [x - 0.02, y - 1.16];
const pile = (x, y, z, n) => { const i = clamp(floor(y / 0.15), 0, n - 1), s = 0.035 * Math.sin(i * 2.4 + n); return can(x - s, y - 0.15 * i - 0.075, z + s, 0.31, 0.07, 0.025); };
const coins = (x, y, z) => min(pile(x - 1.36, y, z + 0.25, 5), pile(x - 1.16, y, z - 0.45, 2));
const groove = (x, y) => abs(box(x, y - 1.16, 0, 0.8, 0.78, 1, 0.06)) - 0.03;
const wheel = (x, y, q) => { const [a, b] = dial(x, y), [u, v] = turn(a, b, 45), s = max(abs(u), abs(v)), t = min(abs(u), abs(v)); return min(slab(abs(hypot(a, b) - R) - 0.05, q, 0.08, 0.03), box(s - 0.62, t, q - 0.04, 0.12, 0.06, 0.05, 0.03)); };
export default {
  dist: (X, y, Z) => {
    const [x, z] = spin(X, Z), q = z - D;
    let d = cut(box(x, y - 1.16, z, 1, 0.98, D, 0.08), max(groove(x, y), -q - 0.1));
    d = min(d, can(x - 0.82, abs(y - 1.16) - 0.48, q - 0.03, 0.1, 0.16), wheel(x, y, q));
    d = min(d, box(abs(x) - 0.7, y - 0.1, abs(z) - 0.42, 0.18, 0.1, 0.16, 0.02));
    return min(d, coins(X, y, Z)) * 0.75;
  },
  shade: (X, y, Z) => {
    if (coins(X, y, Z) < 0.01) return 0.92; const [x, z] = spin(X, Z), q = z - D, [a, b] = dial(x, y);
    if (wheel(x, y, q) < 0.005) return 0.95; if (q > -0.02 && hypot(a, b) < R) return 0.05 + 0.9 * face(a / 0.92 + 0.5, 0.5 - b / 0.92);
    return q < -0.02 && groove(x, y) < 0.01 && abs(x) < 0.9 && z > 0 ? 0.05 : y < 0.17 ? 0.25 : 0.66;
  },
  from: [1.4, 2.6, 6], to: [0.07, 1, 0], fov: 29, key: [-1.5, 3.2, 6],
};
