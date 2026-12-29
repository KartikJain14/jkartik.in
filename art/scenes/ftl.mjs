// ftl, Fool The LLM: a robot that guards a secret word, mouth zipped shut, already wearing the fool's cap.
import { box, can, ball, rod, min, max, abs, floor, hypot, melt, mix, rect } from '../kit.mjs';
/** a horn of the cap: a bent tube that gets thinner, from a over b to c */
const horn = (a, b, c, r1, r2, n = 7) => {
  const at = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return a.map((v, k) => mix(mix(v, b[k], t), mix(b[k], c[k], t), t)); });
  const mid = a.map((v, k) => (v + 2 * b[k] + c[k]) / 4);
  return (x, y, z) => { const far = hypot(x - mid[0], y - mid[1], z - mid[2]) - 1.1; if (far > 0.4) return far; let d = 9; for (let i = 0; i < n; i++) d = melt(d, rod(x, y, z, at[i], at[i + 1], mix(r1, r2, (i + 0.5) / n)), 0.06); return d; };
};
const tips = [[-1.22, 1.42, 0.15], [0.52, 2.02, 0.2], [1.22, 1.42, 0.15]];
const horns = [horn([-0.38, 1.12, 0], [-0.88, 2.22, 0], tips[0], 0.42, 0.1), horn([0, 1.25, 0], [-0.05, 2.42, 0], tips[1], 0.4, 0.1), horn([0.38, 1.12, 0], [0.88, 2.22, 0], tips[2], 0.42, 0.1)];
const hem = (x) => 1.08 + 0.17 * abs((((x + 9) / 0.44) % 1) * 2 - 1); // the zigzag edge of the cap on the forehead
const parts = (x, y, z) => {
  const head = box(x, y - 0.67, z, 0.86, 0.65, 0.62, 0.15);
  return [
    min(head, can(abs(x) - 0.94, y - 0.66, z, 0.26, 0.12, 0.03)),
    ...horns.map((h, i) => { const d = max(h(x, y, z), 1.27 - y); return i === 1 ? d : min(d, max(head - 0.05, hem(x) - y, i ? -x : x)); }),
    min(...tips.map((t) => ball(x - t[0], y - t[1] + 0.1, z - t[2], 0.18))),
    box(x - 0.47, y - 0.33, z - 0.64, 0.07, 0.15, 0.05, 0.03), // the zip's pull
  ];
};
export default {
  dist: (x, y, z) => min(...parts(x, y, z)) * 0.75,
  shade: (x, y, z, nx, ny, nz) => {
    const d = parts(x, y, z), who = d.indexOf(min(...d));
    if (who === 2) return 0.35;
    if (who || nz < 0.6) return 0.92;
    if (rect(x, y - 0.82, 0.66, 0.19, 0.12) < 0) return 0.02;
    const m = y - 0.38, tooth = floor(x / 0.055 + 100) % 4;
    if (rect(x - 0.47, y - 0.33, 0.115, 0.195, 0.05) < 0) return 0.02;
    if (x > -0.55 && x < 0.4 && (abs(m) < 0.028 || (abs(m) < 0.1 && (tooth === 0 && m > 0 || tooth === 2 && m < 0)))) return 0.02;
    return y > hem(x) - 0.045 ? 0.02 : 0.85;
  },
  glow: (x, y, z) => z > 0.6 && rect(abs(x - 0.09) - 0.28, y - 0.83, 0.09, 0.115, 0.08) < 0 ? 1 : 0, // it looks the other way
  from: [1.3, 2.2, 5.9], to: [0, 1.0, 0], fov: 32.5, key: [-3, 4.6, 5],
};
