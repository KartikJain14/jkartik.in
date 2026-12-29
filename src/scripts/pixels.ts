// Small shared parts for everything drawn in pixels: the portrait, the dive, the 404 face, the tab icon.
/** An 8 × 8 ordered screen: a dot is printed where the wanted tone is above its threshold. */
export const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64);
export const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** A CSS hex colour as one 32-bit canvas pixel. */
export const pixel = (hex: string) => { const c = hex.trim().slice(1); return (255 << 24 | parseInt(c.slice(4, 6), 16) << 16 | parseInt(c.slice(2, 4), 16) << 8 | parseInt(c.slice(0, 2), 16)) >>> 0; };

/** A drawing made of characters: o = light, x = dark, anything else = nothing. */
export interface Sprite { w: number; h: number; at: Uint8Array }
export const sprite = (drawing: string, outline = false): Sprite => {
  const rows = drawing.replace(/^\n/, '').split('\n'), edge = outline ? 1 : 0;
  const w = Math.max(...rows.map((r) => r.length)) + 2 * edge, h = rows.length + 2 * edge;
  const at = new Uint8Array(w * h);
  rows.forEach((row, y) => [...row].forEach((c, x) => { at[(y + edge) * w + x + edge] = c === 'o' ? 1 : c === 'x' ? 2 : 0; }));
  // a dark line all around keeps a light drawing readable on light paper
  if (outline) { const inner = at.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!inner[y * w + x]) for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const a = x + i, b = y + j; if (a >= 0 && b >= 0 && a < w && b < h && inner[b * w + a]) at[y * w + x] = 2; } }
  return { w, h, at };
};
