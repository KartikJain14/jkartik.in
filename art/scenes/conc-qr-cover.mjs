// conc-qr-cover, two scans of one badge at the same moment: two identical lunches race neck and neck, and both wear the number 1.
import { ball, box, can, rod, rect, hypot, min, max, turn } from '../kit.mjs';
const WAY = 22, AT = [-1.25, 1.25]; // both run the same way, side by side
const track = (x, z) => turn(x + 0.05, z, WAY), tilt = (x, y) => turn(x, y - 0.86, -11);
const lunch = (x, y, z) => { // runs towards +x
  const [a, b] = tilt(x, y);
  const dome = max(hypot(a, b / 1.05, z) - 0.66, -b), plate = can(a, b, z, 0.82, 0.05, 0.04), knob = min(ball(a, b - 0.8, z, 0.1), can(a, b - 0.7, z, 0.045, 0.06));
  const leg = (s, k, f, up) => { const [p, q] = turn(x - f[0], y - f[1], up); return min(rod(x, y, z, [0, 0.8, s], k, 0.08), rod(x, y, z, k, f, 0.07), box(p - 0.1, q, z - s, 0.2, 0.09, 0.11, 0.08)); };
  return min(dome, plate, knob, leg(0.22, [0.42, 0.56, 0.22], [0.5, 0.18, 0.22], 14), leg(-0.22, [-0.12, 0.42, -0.22], [-0.62, 0.36, -0.22], -70));
};
export default {
  dist: (x, y, z) => { const [a, c] = track(x, z); return min(...AT.map((s) => lunch(a, y, c - s))) * 0.8; },
  shade: (x, y) => y < 0.62 ? 1.3 : 0.88,
  glow: (x, y, z) => {
    const [a, c] = track(x, z), [p, q] = tilt(a, y), d = c - (c > 0 ? AT[1] : AT[0]), [u] = turn(p, d, -30), v = q - 0.31;
    if (q > 0.07 && d > 0 && hypot(u, v) < 0.24) return rect(u - 0.01, v, 0.045, 0.155) < 0 || rect(u + 0.05, v - 0.1, 0.05, 0.035) < 0 || rect(u - 0.01, v + 0.135, 0.1, 0.03) < 0 ? 1 : -2; // the start number
    return y < 0.6 ? 0.32 : 0;
  },
  from: [2.4, 1.7, 9.2], to: [-0.17, 0.82, 0], fov: 17.2, gloss: 1, floor: 0.4, key: [-1.7, 4.8, 4.6],
};
