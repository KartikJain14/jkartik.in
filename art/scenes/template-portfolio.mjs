// template-portfolio, a website for people who never wrote code: a web page as a model kit; the one part you fill in, you, is snapped out.
import { rod, rect, disc, slab, hypot, abs, min, cut, turn } from '../kit.mjs';
const place = (x, y, z) => { const [a, c] = turn(x - 0.3, z + 0.3, -12), [b, d] = turn(y, c, -9); return [a, b - 0.97, d]; };
const card = (x, y, z) => { const [a, c] = turn(x + 1.13, z - 0.6, 16), [b, d] = turn(y, c, -16); return [a, b - 0.46, d]; };
const parts = (u, v) => min(cut(rect(u, v - 0.55, 0.98, 0.15, 0.05), min(disc(u + 0.8, v - 0.55, 0.055), disc(u + 0.6, v - 0.55, 0.055), disc(u + 0.4, v - 0.55, 0.055))),
  rect(u - 0.52, v - 0.16, 0.44, 0.09, 0.04), rect(u - 0.52, v + 0.13, 0.44, 0.06, 0.04), rect(u - 0.52, v + 0.33, 0.44, 0.06, 0.04), rect(u - 0.34, v + 0.59, 0.26, 0.1, 0.1));
const GATES = [[-0.6, 0.86, -0.6, 0.6], [0.6, 0.86, 0.6, 0.6], [1.22, 0.16, 0.9, 0.16], [1.22, -0.13, 0.9, -0.13], [1.22, -0.33, 0.9, -0.33], [0.34, -0.86, 0.34, -0.55], [-1.22, -0.18, -1, -0.18], [-0.54, -0.86, -0.54, -0.66]];
export default {
  dist: (x, y, z) => {
    const [u, v, w] = place(x, y, z);
    let kit = min(hypot(rect(u, v, 1.24, 0.88, 0.14), w) - 0.075, slab(parts(u, v), w, 0.07, 0.02), slab(abs(rect(u + 0.54, v + 0.18, 0.44, 0.44, 0.06)) - 0.022, w, 0.03));
    for (const [a, b, c, d] of GATES) kit = min(kit, rod(u, v, w, [a, b, 0], [c, d, 0], 0.035));
    const [p, q, r] = card(x, y, z);
    return min(kit, slab(rect(p, q, 0.46, 0.46, 0.06), r, 0.06, 0.02)) * 0.85;
  },
  glow: (x, y, z) => { const [a, b, r] = card(x, y, z); return r > 0.03 && r < 0.1 && rect(a, b, 0.37, 0.37) < 0 && (disc(a, b - 0.11, 0.16) < 0 || disc(a, b + 0.42, 0.32) < 0) ? -2 : 0; },
  shade: () => 0.98,
  from: [1.4, 2.0, 5.9], to: [-0.05, 0.9, 0], fov: 25.5, key: [-0.9, 4.6, 4.8], lift: 1.1,
};
