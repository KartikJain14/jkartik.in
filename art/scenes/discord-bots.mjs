// discord-bots, bots that welcome new people: a small robot bellhop in a pillbox cap, holding out your own key with a tag on it.
import { ball, box, can, rod, rect, slab, hypot, abs, min, cut, melt, turn } from '../kit.mjs';
const cap = (x, y, z) => { const [a, b] = turn(x + 0.1, y - 1.72, 7); return [a, b, z]; };
const KX = 1.12, KY = 0.98, KZ = 0.42;
const key = (x, y, z) => { // hangs from the hand by its ring, the tag beside it
  const u = x - KX, v = y - KY, [a, b] = turn(u - 0.17, v + 0.13, 32);
  const metal = min(abs(hypot(u, v) - 0.2) - 0.07, rect(u, v + 0.55, 0.065, 0.36), rect(u + 0.15, v + 0.83, 0.15, 0.06), rect(u + 0.12, v + 0.63, 0.12, 0.055));
  return min(slab(metal, z - KZ, 0.06, 0.02), slab(cut(rect(a, b + 0.3, 0.15, 0.24, 0.07), hypot(a, b + 0.14) - 0.04), z - KZ - 0.1, 0.03, 0.01));
};
export default {
  dist: (x, y, z) => {
    const head = box(x, y - 1.23, z, 0.6, 0.38, 0.46, 0.2);
    const body = melt(box(x, y - 0.5, z, 0.42, 0.34, 0.34, 0.15), can(x, y - 0.85, z, 0.16, 0.1), 0.05);
    const feet = min(box(x - 0.21, y - 0.09, z - 0.06, 0.17, 0.09, 0.26, 0.07), box(x + 0.21, y - 0.09, z - 0.06, 0.17, 0.09, 0.26, 0.07));
    const [a, b, c] = cap(x, y, z), hat = min(can(a, b, c, 0.4, 0.2, 0.04), ball(a, b - 0.22, c, 0.07));
    const arms = min(rod(x, y, z, [0.4, 0.68, 0], [0.74, 0.8, 0.25], 0.09), rod(x, y, z, [0.74, 0.8, 0.25], [KX - 0.02, 1.12, KZ], 0.09), ball(x - KX, y - 1.17, z - KZ, 0.14),
      rod(x, y, z, [-0.4, 0.68, 0], [-0.64, 0.42, 0.12], 0.09), ball(x + 0.65, y - 0.38, z - 0.12, 0.125));
    return min(head, body, feet, hat, arms, key(x, y, z)) * 0.9;
  },
  shade: (x, y, z) => {
    const [, b] = cap(x, y, z);
    if (y > 1.55 && b < 0.04 && b > -0.09) return 0.3; // the band of the cap
    if (y < 0.85 && z > 0.25 && abs(abs(x) - 0.15) < 0.045 && abs(((y - 0.3) % 0.17) - 0.08) < 0.04) return 0.08;
    return 0.9;
  },
  glow: (x, y, z) => {
    if (z < 0.4 || y < 0.9 || rect(x, y - 1.22, 0.45, 0.24, 0.12) > 0) return 0;
    return hypot(abs(x) - 0.2, (y - 1.26) * 0.8) < 0.085 || (abs(hypot(x, y - 1.2) - 0.13) < 0.025 && y < 1.13) ? 1 : -1;
  },
  from: [1.3, 1.9, 5.9], to: [0.28, 0.95, 0], fov: 26.5, key: [-2.6, 3.6, 5],
};
