// Turns one setting of a heading into another: the letters fall apart into square pixels, which fly to their places
// in the new letters. The heading stays real text throughout; it is only see-through while the pixels are in the air.
import { reduced } from './ui';

interface Air { x: number; y: number }
interface Flight { stop: () => Air[] }
const flights = new WeakMap<HTMLElement, Flight>();

/** Where the ink of the heading is, as a list of squares of `size` px, from left to right line by line. */
const inkOf = (el: HTMLElement, size: number, origin: DOMRect): Air[] => {
  const style = getComputedStyle(el), out: Air[] = [];
  const text = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node; (node = text.nextNode());) for (const word of node.textContent!.matchAll(/\S+/g)) {
    const range = document.createRange();
    range.setStart(node, word.index); range.setEnd(node, word.index + word[0].length);
    const box = range.getBoundingClientRect();
    const w = Math.ceil(box.width) + 8, h = Math.ceil(box.height);
    if (w < 9 || !h) continue;
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const m = ctx.measureText(word[0]);
    ctx.fillText(word[0], 4, (h + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2);
    const data = ctx.getImageData(0, 0, w, h).data, half = size / 2;
    for (let x = half; x < w; x += size) for (let y = half; y < h; y += size) {
      if (data[((y | 0) * w + (x | 0)) * 4 + 3] > 127) out.push({ x: box.left - origin.left - 4 + x - half, y: box.top - origin.top + y - half });
    }
  }
  return out;
};

export const morph = (el: HTMLElement, change: () => void, force = 1) => {
  const caught = flights.get(el)?.stop();
  if (reduced.matches) { change(); return; }
  const parent = el.offsetParent as HTMLElement, origin = parent.getBoundingClientRect();
  const em = parseFloat(getComputedStyle(el).fontSize), size = Math.max(2, Math.round(em / 44));
  const start = caught ?? inkOf(el, size, origin);
  change();
  const end = inkOf(el, size, origin);
  if (!start.length || !end.length) return;

  // neighbours fly to neighbours: both lists run left to right, with a little shuffling so columns don't show
  const near = (list: Air[]) => list.map((p) => ({ p, key: (Math.floor(p.y / (em * 0.82)) * 1e5) + p.x + Math.random() * em * 0.3 })).sort((a, b) => a.key - b.key).map((o) => o.p);
  const a = near(start), b = near(end), n = Math.max(a.length, b.length);
  const bits = Array.from({ length: n }, (_, i) => {
    const s = a[Math.floor((i * a.length) / n)], e = b[Math.floor((i * b.length) / n)], turn = Math.random() * Math.PI * 2, far = Math.random() ** 1.6;
    return { s, e, bx: Math.cos(turn) * far * em * 0.75 * force, by: (Math.sin(turn) * 0.6 + 0.12) * far * em * 0.75 * force, wait: 0.3 * Math.random() + 0.2 * (s.x / origin.width), at: { ...s } };
  });

  const box = el.getBoundingClientRect(), edge = em * 0.7;
  const x0 = Math.max(0, box.left - origin.left - edge), y0 = Math.max(0, box.top - origin.top - edge);
  const w = Math.min(origin.width, box.right - origin.left + edge) - x0, h = Math.min(origin.height, box.bottom - origin.top + edge) - y0;
  const canvas = document.createElement('canvas'), ratio = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.ceil(w * ratio); canvas.height = Math.ceil(h * ratio);
  canvas.className = 'morph'; canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = `position:absolute;left:${x0}px;top:${y0}px;width:${canvas.width / ratio}px;height:${canvas.height / ratio}px;z-index:3;pointer-events:none`;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(ratio, ratio);
  ctx.fillStyle = getComputedStyle(el).color;
  el.style.color = 'transparent';
  parent.append(canvas);

  let frame = 0;
  const done = () => { cancelAnimationFrame(frame); removeEventListener('resize', done); canvas.remove(); el.style.color = ''; flights.delete(el); };
  addEventListener('resize', done);
  flights.set(el, { stop: () => { done(); return bits.map((o) => o.at); } });
  const begin = performance.now(), length = 900;
  const step = (now: number) => {
    const t = Math.min(1, Math.max(0, (now - begin) / length));
    ctx.clearRect(0, 0, w, h);
    for (const o of bits) {
      const q = Math.min(1, Math.max(0, (t - o.wait) / 0.5)), go = q * q * (3 - 2 * q), up = Math.sin(Math.PI * q);
      o.at.x = o.s.x + (o.e.x - o.s.x) * go + o.bx * up; o.at.y = o.s.y + (o.e.y - o.s.y) * go + o.by * up;
      const s = size * (1 - 0.35 * up) + 0.4;
      ctx.fillRect(o.at.x - x0, o.at.y - y0, s, s);
    }
    if (t < 1) frame = requestAnimationFrame(step); else done();
  };
  step(begin);
};
