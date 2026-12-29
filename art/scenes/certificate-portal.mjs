// certificate-portal, makes and emails a certificate for every name in a spreadsheet: one certificate with a big ribbon seal, and identical copies queuing behind it.
import { slab, rect, disc, min, max, abs, cos, hypot, turn, decal } from '../kit.mjs';
const print = await decal(`<rect width="250" height="180" fill="#fff"/><rect x="13" y="13" width="224" height="154" fill="none" stroke="#000" stroke-width="6"/>
  <rect x="34" y="36" width="116" height="14"/><rect x="34" y="70" width="84" height="7"/><rect x="34" y="88" width="66" height="7"/><rect x="34" y="136" width="56" height="6"/>`, 250, 180);
const lean = (x, y, z, i) => { const [b, c] = turn(y - 0.03, z - 0.5 + i * 0.52, 9); const a = x + 0.3 - i * 0.12, q = b - 0.92; return [a, q, c - 0.06 * a * a - 0.45 * max(0, q - a - 1.35) ** 2]; };
const sheet = (p) => slab(rect(p[0], p[1], 1.28, 0.9, 0.02), p[2], 0.022, 0.01);
const seal = ([x, y, z]) => {
  const a = x - 0.62, b = y - 0.02, r = hypot(a, b), k = Math.atan2(b, a);
  const tail = (deg) => { const [u, v] = turn(a, b, deg); return slab(max(rect(u, v + 0.42, 0.15, 0.42), -(v + 0.84 - abs(u) * 0.9)), z - 0.05, 0.03, 0.01); };
  return [min(tail(20), tail(-20)), slab(r - 0.43 - 0.035 * cos(k * 14), z - 0.09, 0.06, 0.03), slab(disc(a, b, 0.26), z - 0.17, 0.05, 0.03)];
};
export default {
  dist: (x, y, z) => { const p = lean(x, y, z, 0); let d = min(sheet(p), ...seal(p)); for (let i = 1; i < 4; i++) d = min(d, sheet(lean(x, y, z, i))); return d * 0.75; },
  shade: (x, y, z) => {
    const s = seal(lean(x, y, z, 0)); if (s[2] < 0.01) return 0.95; if (s[1] < 0.01) return 0.32; if (s[0] < 0.01) return 0.2;
    for (let i = 0; i < 4; i++) { const q = lean(x, y, z, i); if (abs(q[2]) < 0.04) return 0.05 + 0.87 * print((q[0] + 1.28) / 2.56, (0.9 - q[1]) / 1.8); } return 0.85;
  },
  from: [2.1, 2.5, 5.8], to: [-0.02, 0.98, 0], fov: 29, key: [1.6, 3.6, 5], lift: 1.06,
};
