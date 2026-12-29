// mpstme-pics, photo galleries with a lock on them: a chunky camera whose lens has a keyhole in it.
import { box, can, rect, hypot, abs, min, cut } from '../kit.mjs';
const LX = 0.1, LY = 0.72;
export default {
  dist: (x, y, z) => {
    const body = box(x, y - 0.68, z, 1.12, 0.66, 0.36, 0.13);
    const hump = box(x - LX, y - 1.4, z, 0.4, 0.2, 0.3, 0.1);
    const knobs = min(can(x + 0.72, y - 1.4, z, 0.17, 0.12, 0.03), can(x - 0.82, y - 1.38, z, 0.2, 0.07, 0.02));
    const u = x - LX, v = y - LY;
    let lens = min(can(u, z - 0.55, v, 0.6, 0.3, 0.04), can(u, z - 0.85, v, 0.54, 0.24, 0.05));
    lens = cut(lens, can(u, z - 1.1, v, 0.43, 0.14, 0.02));
    return min(body, hump, knobs, lens) * 0.9;
  },
  shade: (x, y, z) => {
    const r = hypot(x - LX, y - LY);
    if (r < 0.44 && z > 0.8) return 0.05;
    if (z > 0.34 && z < 0.4 && y > 0.38 && y < 1.06) return 0.22;
    if (r > 0.5 && z > 0.6 && z < 0.8) return 0.2;
    return 0.9;
  },
  glow: (x, y, z) => {
    const u = x - LX, v = y - LY;
    if (z > 0.27 && z < 0.4 && rect(u, y - 1.42, 0.25, 0.1, 0.03) < 0) return -1; // the flash window
    return z > 0.8 && z < 1 && (hypot(u, v - 0.1) < 0.13 || (v < 0.1 && v > -0.24 && abs(u) < 0.05 + (0.1 - v) * 0.2)) ? 0.95 : 0;
  },
  from: [1.6, 1.9, 5.8], to: [0.05, 0.77, 0.2], fov: 24.5, key: [-2.4, 4.2, 4.5],
};
