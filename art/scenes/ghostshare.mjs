// ghostshare, rooms that lock and then vanish: a bedsheet ghost with a keyhole in its belly.
import { ball, melt, max, min, abs, cos, hypot, step, turn, rod } from '../kit.mjs';
const sheet = (x, y, z) => {
  if (y > 1.36) return ball(x, y - 1.36, z, 0.72);
  const t = 1 - y / 1.36, wave = cos(Math.atan2(z, x) * 8 + 0.3);
  return max(hypot(x, z) - 0.72 - 0.2 * t * t - 0.12 * step(0.2, 1, t) * wave, 0.11 - 0.11 * wave - y);
};
const keyhole = (x, y) => min(hypot(x, y - 0.94) - 0.18, max(abs(x) - 0.07 - (0.94 - y) * 0.22, y - 0.94, 0.44 - y));
export default {
  dist: (X, y, Z) => {
    const [x, z] = turn(X, Z, -7), side = abs(x);
    const arm = min(rod(side, y, z, [0.55, 1.0, 0.1], [0.85, 1.12, 0.25], 0.19), rod(side, y, z, [0.85, 1.12, 0.25], [1.03, 1.3, 0.32], 0.15));
    return melt(sheet(x, y, z), arm, 0.25) * 0.6;
  },
  shade: (X, y, Z) => {
    const [x, z] = turn(X, Z, -7);
    return z > 0 && min(keyhole(x, y), hypot((abs(x) - 0.25) * 1.35, y - 1.53) - 0.16) < 0 ? 0.02 : 0.92;
  },
  from: [1.1, 2.3, 6], to: [0, 0.96, 0], fov: 30, key: [-3, 4.6, 5], gloss: 0.05,
};
