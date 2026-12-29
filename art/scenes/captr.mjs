// captr, turns videos into an illustrated document: a film clapperboard whose slate is a page with a picture and text.
import { box, min, abs, floor, turn, decal } from '../kit.mjs';
const page = await decal(`<rect width="190" height="130" fill="#fff"/>
  <rect x="12" y="14" width="86" height="64" fill="#000"/><circle cx="78" cy="32" r="9" fill="#fff"/><path d="M12 78 42 36 64 62 74 52 98 78z" fill="#fff"/><path d="M10 79H100" stroke="#000" stroke-width="5"/>
  <path d="M112 19H178M112 37H178M112 55H178M112 73H156M12 95H178M12 113H128" stroke="#000" stroke-width="8"/>`, 190, 130);
const place = (X, Y, Z) => { const [x, z] = turn(X, Z, 12), [b, c] = turn(Y, z, -8); return [x, b, c]; };
const stick = (a, b, c) => box(a, b, c, 1.02, 0.125, 0.1, 0.02);
const open = (a, b, c) => { const [p, q] = turn(a + 0.98, b - 1.5, 16); return [p - 0.98, q - 0.13, c]; };
export default {
  dist: (x, y, z) => {
    const [a, b, c] = place(x, y, z);
    return min(box(a, b - 0.68, c, 1.0, 0.68, 0.05, 0.015), stick(a, b - 1.44, c), stick(...open(a, b, c))) * 0.9;
  },
  shade: (x, y, z, nx, ny, nz) => {
    const [a, b, c] = place(x, y, z);
    if (nz < 0.5) return 0.85;
    if (b < 1.315) return 0.02 + 0.92 * page(a / 2 + 0.5, 1 - b / 1.33);
    const up = stick(...open(a, b, c)) < 0.01, [p, q] = up ? open(a, b, c) : [a, b - 1.44];
    return abs(q) < 0.09 && floor((up ? p - q : p + q) / 0.23 + 50) % 2 ? 0.03 : 0.95;
  },
  from: [1.3, 2.2, 5.9], to: [0, 1.02, 0], fov: 30, key: [-3, 4.4, 5.4], gloss: 0,
};
