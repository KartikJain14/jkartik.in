// meven, one online application instead of a paper trail for every room and pass: a chunky rubber stamp on a pile of forms, next to the approval it has just left.
import { box, can, cone, ball, melt, min, turn, decal } from '../kit.mjs';
const form = await decal(`<rect width="280" height="200" fill="#fff"/><rect x="18" y="96" width="122" height="88" rx="10"/><path d="M46 140 70 165 113 115" fill="none" stroke="#fff" stroke-width="18"/>
  <rect x="24" y="22" width="86" height="11"/><rect x="24" y="46" width="60" height="9"/>`, 280, 200);
const sheets = [[0, 4], [0.09, -8], [0.18, 6], [0.27, 0]], TILT = 15;
const page = (x, y, z, i) => { const [a, b] = turn(x, z, sheets[i][1] + TILT); return [a, y - sheets[i][0] - 0.035, b]; };
const stamp = (x, y, z) => {
  const [a, b] = turn(x - 0.6, z + 0.3, TILT), h = y - 0.3;
  return [box(a, h - 0.1, b, 0.56, 0.1, 0.4, 0.02), min(box(a, h - 0.32, b, 0.6, 0.13, 0.44, 0.05), can(a, h - 0.47, b, 0.3, 0.05, 0.03), melt(cone(a, h - 0.8, b, 0.2, 0.15, 0.4, 0.02), ball(a, (h - 1.28) * 1.3, b, 0.4) * 0.8, 0.16))];
};
export default {
  dist: (x, y, z) => { let d = min(...stamp(x, y, z)); for (let i = 0; i < 4; i++) d = min(d, box(...page(x, y, z, i), 1.4, 0.03, 1, 0.012)); return d * 0.8; },
  shade: (x, y, z, nx, ny) => { const s = stamp(x, y, z); if (s[0] < 0.01) return 0.06; if (s[1] < 0.01) return 0.82; const p = page(x, y, z, 3); return ny > 0.8 && p[1] > 0 ? 0.05 + 0.85 * form((p[0] + 1.4) / 2.8, (p[2] + 1) / 2) : 0.85; },
  from: [0.5, 4.2, 5.4], to: [0.03, 0.62, 0], fov: 32.4,
};
