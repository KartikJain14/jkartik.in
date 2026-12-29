// railway-concession: a Mumbai local, as a chunky toy, driving out of the train pass that the students apply for.
import { box, can, rect, slab, min, max, abs, hypot, turn, cut } from '../kit.mjs';
const TW = 1.75, TH = 0.98, up = 1.02, B = 0.3, front = 0.8, end = 1.5, cx = 0.38; // the pass; the train's floor, its front, where the track ends, how far right it stands
const at = (x, y, z) => { const [a, b] = turn(x, z, 8); return [a, y, b]; };
const pass = (x, y) => max(rect(x, y - up, TW, TH, 0.1), 0.19 - hypot(abs(x) - TW, y - up));
const panes = (x, y) => rect(abs(x) - 0.33, y - 1.2, 0.26, 0.23, 0.05);
export default {
  dist: (X, Y, Z) => {
    let [x, y, z] = at(X, Y, Z); let d = slab(pass(x, y), z, 0.05, 0.02); x -= cx;
    d = min(d, box(x, y - B - 0.65, z - front / 2, 0.75, 0.65, front / 2, 0.12));
    d = cut(d, slab(panes(x, y), z - front, 0.06));
    d = min(d, can(x, z - front, y - 0.72, 0.15, 0.08, 0.03));                            // headlamp
    d = min(d, box(x, y - 0.24, z - front / 2, 0.55, 0.12, front / 2 - 0.1, 0.04));       // underframe
    d = min(d, box(x, y - 0.27, z - front - 0.08, 0.13, 0.09, 0.2, 0.03));                // coupler
    d = min(d, box(abs(x) - 0.5, y - 0.09, z - end / 2, 0.05, 0.07, end / 2, 0.01));      // rails, and the sleepers under them
    const n = min(4, max(0, Math.round((end - 0.14 - z) / 0.36))); d = min(d, box(x, y - 0.03, z - end + 0.14 + n * 0.36, 0.78, 0.035, 0.075, 0.01));
    return d * 0.8;
  },
  shade: (X, Y, Z) => {
    let [x, y, z] = at(X, Y, Z);
    if (z < 0.06) return abs(x + 0.95) < 0.035 && (y + 9) % 0.2 < 0.12 ? 0.05 : 0.55; x -= cx;
    if (z > front - 0.1 && (panes(x, y) < 0.012 || rect(x, y - 1.51, 0.2, 0.04) < 0)) return 0.04; // windscreens, and the board that says where it goes
    if (y > B && y < 1.5 && abs(y - 0.48) < 0.05) return 0.08;
    if (y < 0.075) return 0.5;
    return y < B && y > 0.17 && z < front ? 0.2 : 0.95;
  },
  glow: (X, Y, Z) => { const [x, y, z] = at(X, Y, Z); return z > front && hypot(x - cx, y - 0.72) < 0.12 ? 0.6 : 0; },
  key: [-3, 4.5, 4], from: [0.5, 2.5, 6.1], to: [0.08, 0.79, 0], fov: 31.5,
};
