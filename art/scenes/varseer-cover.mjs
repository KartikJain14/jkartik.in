// varseer-cover, "Finding a bug's siblings": a collector's box with three beetles of the same kind. One has been patched, with a real plaster; the other two have not.
import { box, rod, rect, min, max, abs, hypot, turn } from '../kit.mjs';
const BW = 1.96, BH = 1.06, up = 1.1, step = 1.2;
const lean = (x, y, z) => { const [a, b] = turn(y, z, 12); return [x, a - up, b]; };
const egg = (x, y, z, a, b, c) => { const k = hypot(x / a, y / b, z / c); return k * (k - 1) / (hypot(x / a / a, y / b / b, z / c / c) || 1); };
const cell = (x) => { const n = max(-1, min(1, Math.round(x / step))); return [x - n * step, n]; };
const body = (x, y, z) => egg(x, y + 0.13, z, 0.36, 0.52, 0.2);
const beetle = (x, y, z) => min(body(x, y, z), egg(x, y - 0.42, z, 0.23, 0.17, 0.14));
const plaster = (x, y) => { const [p, q] = turn(x - 0.02, y + 0.13, 30); return [p, rect(p, q, 0.38, 0.15, 0.1)]; };
// legs and feelers are drawn on the board: as solids they would only throw a tangle of shadows
const legs = (x, y) => min(...[[0.15, 0.3, 0.42, 0.42], [0.42, 0.42, 0.44, 0.68], [0.2, -0.02, 0.49, 0.02], [0.49, 0.02, 0.52, -0.16], [0.2, -0.3, 0.46, -0.44], [0.46, -0.44, 0.47, -0.74], [0.08, 0.5, 0.2, 0.76]].map(([a, b, c, d]) => rod(abs(x), y, 0, [a, b, 0], [c, d, 0], 0.036)));
export default {
  dist: (X, Y, Z) => {
    const [x, y, z] = lean(X, Y, Z), [a, n] = cell(x);
    let d = max(box(x, y, z, BW, BH, 0.12, 0.03), -box(x, y, z - 0.12, BW - 0.1, BH - 0.1, 0.09, 0.01));
    d = min(d, beetle(a, y, z - 0.04));
    if (n === -1) d = min(d, max(body(a, y, z - 0.04) - 0.04, plaster(a, y)[1], 0.05 - z));
    return d * 0.7;
  },
  shade: (X, Y, Z) => {
    const [x, y, z] = lean(X, Y, Z), [a, n] = cell(x), [p, e] = plaster(a, y), s = body(a, y, z - 0.04);
    if (n === -1 && s > 0.015 && e < 0.02 && z > 0.05) return abs(p) < 0.14 ? 0.5 : 1.15;
    if (beetle(a, y, z - 0.04) < 0.01) return s < 0.01 && abs(a) < 0.016 ? 0.6 : 0.06;
    return z > 0.02 && z < 0.06 && legs(a, y) < 0 ? 0.03 : 0.95;
  },
  key: [-2.2, 3.2, 6], from: [1.1, 2.0, 5.9], to: [0, 1.08, 0], fov: 36, gloss: 0.5,
};
