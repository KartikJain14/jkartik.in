// hindcribe, Hindi speech to Hindi and English text: an old stage microphone next to two letter blocks, अ and A.
import { box, can, min, max, abs, rod, turn, decal } from '../kit.mjs';
const print = (letter, y) => decal(`<rect width="100" height="100" fill="#fff"/><text x="50" y="${y}" font-size="88" font-weight="700" text-anchor="middle" font-family="Noto Sans Devanagari, Noto Sans, sans-serif">${letter}</text>`, 100, 100);
const hindi = await print('अ', 80), latin = await print('A', 81);
const S = 0.42;
const one = (x, y, z) => { const [a, c] = turn(x - 0.86, z - 0.25, 8); return [a, y - S, c]; };
const two = (x, y, z) => { const [a, c] = turn(x - 0.9, z - 0.2, 22); return [a, y - 3 * S, c]; };
const head = (x, y, z) => { const [a, c0] = turn(x + 0.58, z, -8), [b, c] = turn(y - 1.4, c0, -8); return [a, b, c]; };
const shell = (a, b, c, less = 0) => box(a, b, c, 0.56 - less, 0.7 - less, 0.46 - less, 0.4 - less);
const mic = (x, y, z) => {
  const [a, b, c] = head(x, y, z), slit = abs(((a + 5.1) % 0.2) - 0.1) - 0.045;
  return max(shell(a, b, c), -max(slit, abs(b) - 0.55, 0.1 - abs(b), -c, -shell(a, b, c, 0.12)));
};
const stand = (x, y, z) => min(can(x + 0.58, y - 0.08, z, 0.54, 0.08, 0.03), rod(x + 0.58, y, z, [0, 0.1, 0], [0, 0.75, 0], 0.1), can(x + 0.58, y - 0.66, z, 0.17, 0.09, 0.03));
export default {
  dist: (x, y, z) => min(mic(x, y, z), stand(x, y, z), box(...one(x, y, z), S, S, S, 0.05), box(...two(x, y, z), S, S, S, 0.05)) * 0.7,
  shade: (x, y, z, nx, ny, nz) => {
    if (x < 0.3) return y > 0.75 && shell(...head(x, y, z)) < -0.03 ? 0.02 : 0.88;
    if (nz < 0.7) return 0.85;
    const up = y > 2 * S, [a, b] = up ? two(x, y, z) : one(x, y, z);
    return 0.02 + 0.9 * (up ? latin : hindi)(a / (2 * S) + 0.5, 0.5 - b / (2 * S));
  },
  from: [1.3, 2.3, 6], to: [0.08, 1.0, 0], fov: 30, key: [-3, 4.4, 5.4], gloss: 0.4,
};
