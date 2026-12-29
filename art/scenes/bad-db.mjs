// bad-db, a database engine: the three platters every diagram uses for a database, one knocked out of place and cracked.
import { box, can, cut, min, max, abs, sin, hypot, turn, ring } from '../kit.mjs';
const platter = (x, y, z) => { const d = can(x, y, z, 1.02, 0.235, 0.07); return max(d, -(ring(x, y - 0.05, z, 1.04, 0.035))); };
export default {
  dist: (x, y, z) => {
    const low = platter(x, y - 0.235, z);
    let mid = platter(x - 0.26, y - 0.715, z - 0.12);
    // the crack runs from the front edge up over the top
    const [a, b] = turn(x - 0.26, z - 0.12, 24), wander = 0.09 * sin(b * 9) + 0.05 * sin(b * 23 + y * 14);
    mid = cut(mid, max(abs(a + wander) - 0.05 * max(0, b + 0.2), -b - 0.1));
    const [p, q] = turn(y - 1.33, x + 0.14, -11);
    const top = platter(q, p, z + 0.02);
    return min(low, mid, top) * 0.8;
  },
  shade: (x, y, z, nx, ny) => { const r = hypot(x + 0.1, z); return ny > 0.8 && y > 1.2 && (abs(r - 0.36) < 0.03 || r < 0.1) ? 0.15 : 0.82; },
  from: [1.7, 2.9, 5.6], to: [0.06, 0.8, 0], fov: 29,
};
