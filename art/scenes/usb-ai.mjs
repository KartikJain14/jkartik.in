// usb-ai, a coding assistant that lives in one file and never goes online: a USB stick with a face, its cap off.
import { box, cut, min, max, abs, rect, hypot, turn } from '../kit.mjs';
const stick = (x, y, z) => min(box(x, y - 0.7, z, 0.56, 0.7, 0.27, 0.14), box(x, y - 1.7, z, 0.4, 0.36, 0.17, 0.03));
const cap = (x, y, z) => cut(box(x, y - 0.29, z, 0.56, 0.29, 0.4, 0.12), box(x, y - 0.29, z - 0.2, 0.44, 0.18, 0.45, 0.05));
const place = (x, z) => turn(x + 0.56, z, -4);
export default {
  dist: (x, y, z) => {
    const [a, c] = place(x, z), [p, q] = turn(x - 0.84, z - 0.3, -24);
    return min(stick(a, y, c), cap(p, y, q)) * 0.9;
  },
  shade: (x, y, z, nx, ny, nz) => {
    const [a, c] = place(x, z);
    if (x < 0.22) return nz > 0.7 && min(rect(abs(a) - 0.19, y - 1.81, 0.085, 0.085), rect(a, y - 0.84, 0.42, 0.36, 0.12)) < 0 ? 0.02 : y > 1.42 ? 0.92 : 0.85;
    return nz > 0 && box(...turn(x - 0.84, z - 0.3, -24).toSpliced(1, 0, y - 0.29), 0.45, 0.19, 0.5) < 0 ? 0.05 : 0.88;
  },
  glow: (x, y, z) => {
    const [a, c] = place(x, z), eye = rect(abs(a) - 0.18, y - 0.92, 0.065, 0.12, 0.06), smile = max(abs(hypot(a, y - 0.74) - 0.11) - 0.025, y - 0.72);
    return c > 0.2 && x < 0.22 && min(eye, smile) < 0 ? 1 : 0;
  },
  from: [1.4, 2.3, 5.8], to: [0.05, 0.98, 0], fov: 30, key: [-3, 4.6, 5],
};
