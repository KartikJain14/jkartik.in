// portfolio-audit-cover: a web page with a list of ticks, and the magnifying glass that finds the one that should be a cross. The agent does the audit, a person checks it.
import { box, can, rod, slab, decal, min, max, abs, hypot, turn } from '../kit.mjs';
const PW = 1.6, PH = 1.08, up = 1.12;
const tick = (y) => `<path d="M22 ${y} l14 14 l26 -32" fill="none" stroke="#000" stroke-width="12"/>`;
const page = await decal(`<rect width="320" height="216" fill="#fff"/><rect width="320" height="38" fill="#3a3a3a"/>${[22, 46, 70].map((x) => `<circle cx="${x}" cy="19" r="8" fill="#fff"/>`).join('')}${[78, 128, 178].map((y, i) => tick(y) + `<rect x="84" y="${y - 7}" width="${[190, 150, 170][i]}" height="13" fill="#555"/>`).join('')}`, 320, 216);
const L = [0.72, 1.0, 0.75], R = 0.62; // the lens
const lean = (x, y, z) => { const [a, b] = turn(y, z, 8); return [x, a, b]; };
const glass = (x, y, z) => { const [a, b] = turn(x - L[0], z - L[2], -10); return [a, y - L[1], b]; };
export default {
  dist: (x, y, z) => {
    const [a, b, c] = lean(x, y, z), [p, q, r] = glass(x, y, z);
    const lens = can(p, r, q, R, 0.03), hoop = slab(abs(hypot(p, q) - R - 0.05) - 0.075, r, 0.1, 0.04), grip = rod(p, q, r, [0.52, -0.52, 0], [0.95, -0.95, 0.0], 0.115);
    return min(box(a, b - up, c, PW, PH, 0.05, 0.04), lens, hoop, grip) * 0.8;
  },
  shade: (x, y, z) => {
    const [p, q, r] = glass(x, y, z), h = hypot(p, q);
    if (abs(r) < 0.05 && h < R - 0.02) { const [a, b] = turn(p, q, 45); return min(max(abs(a) - 0.42, abs(b) - 0.09), max(abs(b) - 0.42, abs(a) - 0.09)) < 0 ? 0.03 : 1.15; }
    if (abs(r) < 0.13 && h < R + 0.2) return 0.3;
    if (abs(r) < 0.13 && h < 1.45) return h < 0.95 ? 0.3 : 0.9;
    const [a, b, c] = lean(x, y, z); if (c > 0.03 && abs(a) < PW) return page((a + PW) / PW / 2, (up + PH - b) / PH / 2) * 0.82 + 0.03;
    return 0.8;
  },
  key: [-2.6, 3.6, 5], from: [1.2, 2.1, 5.9], to: [0.02, 1.02, 0], fov: 31,
};
