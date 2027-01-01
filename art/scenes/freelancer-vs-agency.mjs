// Freelancer or agency: "make the button bigger". The small button as it was, and the one the client got.
import { box, can, ball, ring, max, min, melt } from '../kit.mjs';
// a round push button: square base, collar, and a cap with a domed top
const button = (x, y, z, r) => {
  const base = box(x, y - 0.11 * r, z, 1.22 * r, 0.11 * r, 1.22 * r, 0.05 * r);
  const collar = melt(can(x, y - 0.3 * r, z, 1.02 * r, 0.1 * r, 0.03 * r), ring(x, y - 0.38 * r, z, 0.96 * r, 0.06 * r), 0.04 * r);
  const cap = max(can(x, y - 0.62 * r, z, 0.84 * r, 0.42 * r, 0.1 * r), ball(x, y + 0.95 * r, z, 2 * r));
  return min(base, collar, cap);
};
export default {
  dist: (x, y, z) => min(button(x - 0.42, y, z + 0.1, 1.15), button(x + 1.62, y, z - 0.75, 0.3)) * 0.8,
  shade: (x, y, z) => { const big = x > -0.98, r = big ? 1.15 : 0.3; return y > (big ? 0.5 : 0.13) ? 0.95 : y > 0.22 * r ? 0.3 : 0.62; },
  from: [1.5, 3, 5.8], to: [0, 0.5, 0], fov: 29, gloss: 0.6,
};
