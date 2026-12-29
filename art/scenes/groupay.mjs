// groupay, billing for housing societies: a block of flats that is also a coin box, with a coin going into the slot on its roof.
import { box, slab, rect, cut, min, max, abs, floor, clamp, hypot, turn } from '../kit.mjs';
const Wd = 0.86, Dp = 0.6, F = 0.33, B = 0.1, TOP = B + 4 * F + 0.04, R = 0.62;
const near = (v, s, n) => v - s * clamp(Math.round(v / s), -n, n);
const spin = (x, z) => turn(x + 0.03, z, 16);
const face = (x, y) => [x, y - TOP - 0.43];
const coin = (x, y, z) => { const [a, b] = face(x, y); return slab(hypot(a, b) - R, z, 0.09, 0.02); };
const mark = (a, b) => { const [u, v] = turn(a, b, 5), k = ((Math.atan2(u, v) / Math.PI * 2.5 + 10.5) % 1 - 0.5) * Math.PI * 0.4; return hypot(u, v) - 0.39 + abs(k) * 0.37; }; // a star, so it is no currency
export default {
  dist: (X, y, Z) => {
    const [x, z] = spin(X, Z), k = clamp(floor((y - B) / F), 0, 3), fy = y - B - F * (k + 0.5), wx = near(x, 0.52, 1);
    let d = box(x, y - TOP / 2, z, Wd, TOP / 2, Dp, 0.02);
    d = cut(d, max(k || abs(x) > 0.3 ? rect(wx, fy, 0.15, 0.1) : rect(x, fy + 0.03, 0.15, 0.2), Dp - 0.12 - abs(z)));
    d = cut(d, max(rect(abs(z) - 0.27, fy, 0.13, 0.115), Wd - 0.1 - abs(x)));
    d = min(d, box(wx, fy + 0.135, z - Dp, k ? 0.18 : 0.001, 0.018, 0.045, 0.01)); // a ledge under every window
    d = min(d, box(x, y - TOP - 0.01, z, Wd + 0.06, 0.06, Dp + 0.06, 0.02), box(x, y - 0.04, z, Wd + 0.1, 0.04, Dp + 0.12, 0.02));
    d = cut(d, box(x, y - TOP, z, 0.74, 0.3, 0.2, 0.01));
    return min(d, coin(x, y, z)) * 0.7;
  },
  shade: (X, y, Z) => {
    const [x, z] = spin(X, Z), [a, b] = face(x, y), r = hypot(a, b);
    if (coin(x, y, z) < 0.01) return z > 0.07 && (abs(r - 0.525) < 0.03 || mark(a, b) < 0) ? 0.08 : 0.95;
    return abs(z) < Dp - 0.04 && abs(x) < Wd - 0.04 && y < TOP + 0.02 ? 0.05 : 0.85;
  },
  from: [1.7, 3.7, 5.8], to: [0, 1.05, 0], fov: 32.2, key: [0.3, 4.5, 5],
};
