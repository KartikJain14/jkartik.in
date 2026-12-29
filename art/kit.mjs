// Draws the pictures of projects and articles that have no photo: a small 3D object, lit like a still life and
// printed in dots. A scene says what the object is; this file lights it, looks at it and turns it into dots.
//   node art/render.mjs bad-db          draws art/scenes/bad-db.mjs into public/art/bad-db.png
// All distances are "signed distance": how far a point is from a surface, negative inside.
import sharp from 'sharp';

export const { abs, min, max, sin, cos, hypot, sqrt, PI, floor, sign } = Math;
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Turn a pair of coordinates by an angle in degrees: const [x2, z2] = turn(x, z, 30) */
export const turn = (a, b, deg) => { const r = deg * PI / 180, c = cos(r), s = sin(r); return [a * c + b * s, b * c - a * s]; };

// ── solids, all centred on 0,0,0. Move one by passing x - 1, y - 2, z ──
export const ball = (x, y, z, r) => hypot(x, y, z) - r;
/** half sizes, and how round the edges are */
export const box = (x, y, z, w, h, d, r = 0.02) => { const a = abs(x) - w + r, b = abs(y) - h + r, c = abs(z) - d + r; return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r; };
/** standing cylinder: radius, half height, edge rounding. For a lying one pass (y, x, z) or (x, z, y) */
export const can = (x, y, z, r, h, e = 0.02) => { const a = hypot(x, z) - r + e, b = abs(y) - h + e; return min(max(a, b), 0) + hypot(max(a, 0), max(b, 0)) - e; };
/** standing cone or bucket: radius at the bottom and at the top, half height */
export const cone = (x, y, z, r1, r2, h, e = 0.01) => { const t = clamp((y + h) / (2 * h)), q = hypot(x, z) - mix(r1, r2, t), k = 2 * h / hypot(2 * h, r1 - r2); return max(q * k, abs(y) - h) - e; };
/** lying ring: radius, thickness */
export const ring = (x, y, z, R, r) => hypot(hypot(x, z) - R, y) - r;
/** a round rod from a to b */
export const rod = (x, y, z, a, b, r) => { const px = x - a[0], py = y - a[1], pz = z - a[2], bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2]; const t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)); return hypot(px - bx * t, py - by * t, pz - bz * t) - r; };
/** any flat shape (its 2D distance) given a half thickness along the third axis */
export const slab = (flat, z, h, e = 0.01) => { const a = flat + e, b = abs(z) - h + e; return min(max(a, b), 0) + hypot(max(a, 0), max(b, 0)) - e; };
// flat shapes for slab()
export const rect = (x, y, w, h, r = 0) => { const a = abs(x) - w + r, b = abs(y) - h + r; return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - r; };
export const disc = (x, y, r) => hypot(x, y) - r;
// ── putting solids together ──
export const cut = (a, b) => max(a, -b);
/** join two solids with a soft seam, k is how soft (0.05 to 0.3) */
export const melt = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k); return mix(b, a, h) - k * h * (1 - h); };

/** Something printed on a surface: give an SVG drawing (white = light, black = dark) and its size in pixels.
 *  Returns (u, v) => 0..1 with u and v from 0 to 1, v downwards; `outside` is what it gives beyond the edges. */
export const decal = async (svg, w, h, outside = 1) => {
  const { data } = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${svg}</svg>`)).flatten({ background: '#fff' }).toColourspace('b-w').raw().toBuffer({ resolveWithObject: true });
  const n = data.length / (w * h);
  return (u, v) => { const x = floor(u * w), y = floor(v * h); return x < 0 || y < 0 || x >= w || y >= h ? outside : data[(y * w + x) * n] / 255; };
};

export const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64);
export const W = 480, H = 180;

const norm = (v) => { const l = hypot(...v); return v.map((c) => c / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** A scene → brightness 0..1 of every dot. The object stands on the floor y = 0.
 *  dist(x, y, z)                  distance to the object
 *  shade(x, y, z, nx, ny, nz)     how light its material is, 0..1 (default 0.8); n is the direction the surface faces
 *  glow(x, y, z)                  light the surface gives off itself, 0..1 (screens, lamps)
 *  from, to, fov                  where the camera stands, what it looks at, how wide it sees (degrees, vertical)
 *  key                            where the main light comes from
 *  floor                          how bright the pool of light on the floor is (0 = none)
 *  gloss                          0 = paper, 1 = polished
 *  Then: how many dots wide and high, how much closer to look, and `box`, which is told where the object ends. */
export const look = ({ dist, shade = () => 0.8, glow, from = [2.6, 2.3, 5], to = [0, 0.95, 0], fov = 26, key = [-3, 5, 3.5], floor: pool = 0.34, gloss = 0.35, line = 0.7 }, W = 480, H = 180, zoom = 1, box) => {
  const f = norm(to.map((v, i) => v - from[i])), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), k = Math.tan(fov * PI / 360) / zoom;
  const L = norm(key), back = norm([-key[0] * 0.9, 2.2, -4]), S = 3, w = W * S, h = H * S;
  const tone = new Float32Array(w * h), depth = new Float32Array(w * h).fill(99), face = new Float32Array(w * h * 3);
  const shadow = (x, y, z, nx, ny, nz) => { let s = 1; x += nx * 0.02; y += ny * 0.02; z += nz * 0.02; for (let t = 0.03, i = 0; i < 48 && t < 7; i++) { const d = dist(x + L[0] * t, y + L[1] * t, z + L[2] * t); if (d < 0.001) return 0; s = min(s, 9 * d / t); t += clamp(d, 0.02, 0.3); } return clamp(s); };
  const near = (x, y, z, nx, ny, nz) => { let o = 0; for (let i = 1; i < 5; i++) { const e = i * 0.07; o += (e - dist(x + nx * e, y + ny * e, z + nz * e)) / 2 ** i; } return clamp(1 - 3.2 * o); };
  const span = 1.25; // everything stands within this many frame heights of the middle
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const a = (i + 0.5 - w / 2) / (h / 2), b = -(j + 0.5 - h / 2) / (h / 2), p = j * w + i;
    if (abs(a) > span * 1.6 / zoom && W === 480) continue;
    const dx = f[0] + (r[0] * a + u[0] * b) * k, dy = f[1] + (r[1] * a + u[1] * b) * k, dz = f[2] + (r[2] * a + u[2] * b) * k, l = hypot(dx, dy, dz), X = dx / l, Y = dy / l, Z = dz / l;
    let t = 0.5, hit = false; const ground = Y < 0 ? -from[1] / Y : 99;
    for (let n = 0; n < 140 && t < min(ground, 30); n++) { const d = dist(from[0] + X * t, from[1] + Y * t, from[2] + Z * t); if (d < 0.0012) { hit = true; break; } t += d * 0.9; }
    const x = from[0] + X * (hit ? t : ground), y = hit ? from[1] + Y * t : 0, z = from[2] + Z * (hit ? t : ground);
    if (hit) {
      if (box) { box.x0 = min(box.x0, a); box.x1 = max(box.x1, a); box.y0 = min(box.y0, b); box.y1 = max(box.y1, b); }
      const e = 0.0015; let nx = dist(x + e, y, z) - dist(x - e, y, z), ny = dist(x, y + e, z) - dist(x, y - e, z), nz = dist(x, y, z + e) - dist(x, y, z - e); const q = hypot(nx, ny, nz) || 1; nx /= q; ny /= q; nz /= q;
      const m = shade(x, y, z, nx, ny, nz), lit = max(0, nx * L[0] + ny * L[1] + nz * L[2]), s = lit > 0 ? shadow(x, y, z, nx, ny, nz) : 0, ao = near(x, y, z, nx, ny, nz);
      const hx = L[0] - X, hy = L[1] - Y, hz = L[2] - Z, hl = hypot(hx, hy, hz), spec = max(0, (nx * hx + ny * hy + nz * hz) / hl) ** 40 * gloss * s;
      const rim = max(0, nx * back[0] + ny * back[1] + nz * back[2]) * (1 + nx * X + ny * Y + nz * Z) ** 2 * 0.9;
      tone[p] = m * (lit * s * 0.95 + (0.17 + 0.09 * ny) * ao) + spec + rim * ao * (0.35 + 0.65 * m) + (glow ? glow(x, y, z) : 0);
      depth[p] = t; face.set([nx, ny, nz], p * 3);
    } else if (ground < 30 && pool) {
      const away = hypot(x, z) / 2.3, fall = clamp(1 - away * away) ** 1.6;
      if (fall > 0) tone[p] = pool * fall * (1 - step(0.72, 0.97, -b)) * (1 - step(0.74, 0.98, abs(a) * h / w)) * shadow(x, 0, z, 0, 1, 0) * near(x, 0, z, 0, 1, 0);
      depth[p] = 60;
    }
  }
  // a dark line where one form stands in front of another, or a surface turns sharply
  const out = new Float32Array(W * H);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = j * w + i; let v = tone[p];
    if (depth[p] < 60 && i > 1 && j > 1 && i < w - 2 && j < h - 2) {
      let gap = 0; for (const q of [p - 2, p + 2, p - 2 * w, p + 2 * w]) if (depth[q] < 60) gap = max(gap, (depth[p] - depth[q]) * 7, (1 - (face[p * 3] * face[q * 3] + face[p * 3 + 1] * face[q * 3 + 1] + face[p * 3 + 2] * face[q * 3 + 2])) * 0.8);
      v *= 1 - line * clamp(gap);
    }
    out[floor(j / S) * W + floor(i / S)] += min(v, 1.15) / (S * S);
  }
  return out;
};
/** Brightness → dots, on the same 8 × 8 screen as the portrait. A little contrast keeps light faces clean and dark ones dark. */
export const dots = (tone, lift = 1, W = 480, H = 180) => { const at = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) { const v = clamp((tone[i] * lift - 0.05) / 0.83); at[i] = v ** 0.92 > BAYER[(floor(i / W) % 8) * 8 + (i % W) % 8] ? 1 : 0; } return at; };
