// acm-infra-cover, "An inbox for every member": a wall of pigeonholes, one per member, stuffed with letters. The bottom shelf is the server that runs it.
import { box, min, abs, floor, clamp, turn, cut } from '../kit.mjs';
const CW = 0.8, CH = 0.62, D = 0.5, base = 0.5;
// letters: column, row (from the bottom), lean in degrees, how far it sticks out, sideways, up
const mail = [[0, 2, -14, 0.22, 0, 0], [1, 2, 10, 0.12, 0.03, 0], [1, 1, -8, 0.3, -0.04, 0.02], [2, 1, 16, 0.2, 0, 0.02], [0, 0, 12, 0.24, 0.02, 0.02], [2, 0, -10, 0.16, 0, 0]];
const place = ([c, r, deg, out, sx, sy], x, y, z) => { const [a, b] = turn(x - (c - 1) * CW - sx, y - base - (r + 0.5) * CH - sy, deg); return [a, b, z - D - out + 0.1]; };
const letter = (x, y, z) => box(x, y, z, 0.31, 0.2, 0.03, 0.015);
export default {
  dist: (x, y, z) => {
    let d = box(x, y - (base + CH * 3 + 0.06) / 2, z, CW * 1.5 + 0.08, (base + CH * 3 + 0.06) / 2, D, 0.03);
    const c = clamp(floor(x / CW + 1.5), 0, 2), r = clamp(floor((y - base) / CH), 0, 2);
    d = cut(d, box(x - (c - 1) * CW, y - base - (r + 0.5) * CH, z - D, CW / 2 - 0.055, CH / 2 - 0.055, 0.75, 0.02));
    for (const m of mail) d = min(d, letter(...place(m, x, y, z)));
    return d * 0.8;
  },
  shade: (x, y, z, _, __, nz) => {
    for (const m of mail) { const [a, b, c] = place(m, x, y, z); if (letter(a, b, c) < 0.004) return nz > 0.7 && abs(b - 0.2 + (0.31 - abs(a)) * 0.75) < 0.022 ? 0.1 : 1; }
    if (z < D - 0.02 && abs(x) < CW * 1.5 && y > base) return -0.5; // below zero also swallows the light from behind
    if (nz > 0.7 && y < base - 0.08 && y > 0.09) {
      if (x > 0.42 && x < 1.1) return abs(y - 0.255) < 0.05 && abs((x + 9.14) % 0.2 - 0.1) < 0.05 ? 1 : 0.05; // three lamps
      if (x < 0.32 && x > -1.1 && (x + 9) % 0.18 < 0.09) return 0.08;                                        // air slots
    }
    return 0.75;
  },
  glow: (x, y, z) => z > D - 0.01 && y < base - 0.08 && x > 0.42 && abs(y - 0.255) < 0.05 && abs((x + 9.14) % 0.2 - 0.1) < 0.05 && x < 1.1 ? 0.5 : 0,
  key: [-2.8, 4, 4.5], from: [1.9, 2.4, 5.7], to: [0.05, 1.13, 0], fov: 32,
};
