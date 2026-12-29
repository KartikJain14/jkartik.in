// The 404 page: a face made of loose dots. The dots are held in place by springs, so a pointer or a finger combs
// through them. A tap pokes it and it takes that personally; stroking calms it down; left alone it falls asleep.
// After enough pokes it falls apart, gives in and picks a page that does exist.
// It draws only while something moves.
import { hash } from './pixels';
import { reduced } from './ui';

const host = document.querySelector<HTMLElement>('[data-face]')!;
const button = host.querySelector('button')!, canvas = host.querySelector('canvas')!, said = document.getElementById('said')!;
const g = canvas.getContext('2d')!;

/* ── the moods, drawn on a field 100 wide and 40 high ── */
type Pen = CanvasRenderingContext2D;
// on whole dots, so every bar has straight edges and all its corners
const bar = (p: Pen, x: number, y: number, w: number, h: number) => { const k = p.getTransform(), a = Math.round(x * k.a + k.e), b = Math.round(y * k.d + k.f); p.save(); p.resetTransform(); p.fillRect(a, b, Math.round(w * k.a), Math.round(h * k.d)); p.restore(); };
const line = (p: Pen, points: number[][], wide = 5) => { p.lineWidth = wide; p.lineJoin = 'miter'; p.lineCap = 'butt'; p.beginPath(); points.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.stroke(); };
const word = (p: Pen, text: string, x: number, y: number, size: number) => { p.font = `400 ${size}px 'Redaction', Georgia, serif`; p.textAlign = 'center'; p.textBaseline = 'alphabetic'; p.fillText(text, x, y); };
const vein = (p: Pen) => { bar(p, 88.5, -1, 3.6, 12); bar(p, 84.3, 3.2, 12, 3.6); };
const MOODS = {
  flat: (p: Pen) => { bar(p, 12, 15, 24, 5); bar(p, 64, 15, 24, 5); bar(p, 38, 32, 24, 5); },
  cross: (p: Pen) => { MOODS.flat(p); vein(p); },
  ow: (p: Pen) => { line(p, [[14, 7], [33, 17], [14, 27]]); line(p, [[86, 7], [67, 17], [86, 27]]); bar(p, 38, 32, 24, 5); },
  stare: (p: Pen) => { for (const x of [24, 76]) { p.lineWidth = 4.5; p.beginPath(); p.arc(x, 16, 12, 0, 7); p.stroke(); } bar(p, 43, 34, 14, 5); },
  cry: (p: Pen) => { for (const x of [12, 64]) { bar(p, x, 9, 24, 5); bar(p, x + 9.5, 9, 5, 24); } bar(p, 40, 34, 20, 4.5); },
  happy: (p: Pen) => { line(p, [[11, 21], [24, 9], [37, 21]]); line(p, [[63, 21], [76, 9], [89, 21]]); line(p, [[38, 29], [43, 34.5], [57, 34.5], [62, 29]], 4.5); },
  asleep: (p: Pen) => { line(p, [[12, 17], [17, 21], [31, 21], [36, 17]], 4.5); line(p, [[64, 17], [69, 21], [83, 21], [88, 17]], 4.5); bar(p, 45, 32, 10, 5); line(p, [[90, 1], [97, 1], [90, 9], [97, 9]], 2.4); line(p, [[82, 5], [87, 5], [82, 11], [87, 11]], 2); },
  fine: (p: Pen) => word(p, 'fine.', 50, 32, 40),
};
type Mood = keyof typeof MOODS;

/* ── the dots ── */
interface Dot { x: number; y: number; vx: number; vy: number; hx: number; hy: number; floor: number }
let dots: Dot[] = [], W = 0, H = 0, dot = 5, scale = 1, left = 0, top = 0, ink = '#14161c';
let mood: Mood = 'flat', apart = false, frame = 0, last = 0;
let px = -1e4, py = -1e4, lx = 0, ly = 0, gx = 0, gy = 0;                    // the pointer, and where the face looks

/** The places a mood needs dots in, left to right. */
const shape = (m: Mood) => {
  const w = Math.ceil(100 * scale / dot) + 8, h = Math.ceil(40 * scale / dot) + 8, c = document.createElement('canvas');
  c.width = w; c.height = h;
  const p = c.getContext('2d', { willReadFrequently: true })!;
  p.setTransform(scale / dot, 0, 0, scale / dot, 4, 4);
  MOODS[m](p);
  const data = p.getImageData(0, 0, w, h).data, at: [number, number][] = [];
  for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) if (data[(y * w + x) * 4 + 3] > 127) at.push([left + (x - 4) * dot, top + (y - 4) * dot]);
  return at;
};
const aim = (m: Mood) => {
  mood = m; apart = false;
  const at = shape(m), n = dots.length;
  dots.forEach((d, i) => { [d.hx, d.hy] = at[Math.floor(i * at.length / n)]; });
};
const fit = () => {
  const b = button.getBoundingClientRect(), ratio = devicePixelRatio || 1;
  if (!b.width || !b.height) return;
  W = b.width; H = b.height;
  canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  // room around the face for the dots to fly into
  scale = Math.min(W / 104, H / 47);
  dot = Math.max(2.5, Math.round(scale / 1.65 * ratio) / ratio);
  left = (W - 100 * scale) / 2; top = (H - 38 * scale) / 2 + scale * 2;
  ink = getComputedStyle(host).color;
  const most = Math.max(...(Object.keys(MOODS) as Mood[]).map((m) => shape(m).length)), old = dots;
  dots = Array.from({ length: most }, (_, i) => old[i] ?? { x: 0, y: 0, vx: 0, vy: 0, hx: 0, hy: 0, floor: 0 });
  const was = apart;
  aim(mood);
  if (was) fall(); else dots.forEach((d) => { d.x = d.hx; d.y = d.hy; d.vx = d.vy = 0; });
  draw();
};
/** Everything drops into a heap, column by column. */
const fall = () => {
  apart = true;
  const heap = new Map<number, number>();
  for (const d of dots) {
    const col = Math.round((d.x + (hash(d.x, d.y) - 0.5) * 60) / dot), high = heap.get(col) ?? 0;
    heap.set(col, high + 1);
    d.hx = Math.min(W - dot, Math.max(0, col * dot)); d.floor = H - (high + 1) * dot;
    d.vy = -Math.random() * 260; d.vx = (Math.random() - 0.5) * 120;
  }
};

const draw = () => {
  g.clearRect(0, 0, W, H);
  g.fillStyle = ink;
  // a hair smaller than their pitch, so they stay dots
  const size = dot > 3 ? dot - 1 : dot - 0.5;
  for (const d of dots) g.fillRect(d.x, d.y, size, size);
  // wide open eyes follow the pointer
  if (mood === 'stare' && !apart) for (const x of [24, 76]) { const s = 7 * scale; g.fillRect(left + x * scale - s / 2 + gx * 4.6 * scale, top + 16 * scale - s / 2 + gy * 4.6 * scale, s, s); }
};
const tick = (now: number) => {
  const dt = Math.min(0.032, Math.max(0, (now - last) / 1000 || 0.016)); last = now;
  // it looks towards the pointer
  const near = px > -1e3, tx = near ? Math.max(-1, Math.min(1, (px - W / 2) / (W * 0.45))) : 0, ty = near ? Math.max(-1, Math.min(1, (py - H / 2) / (H * 0.6))) : 0;
  gx += (tx - gx) * Math.min(1, dt * 7); gy += (ty - gy) * Math.min(1, dt * 7);
  const reach = Math.max(30, 8.5 * scale), sx = gx * 2.6 * scale, sy = gy * 1.8 * scale;
  let moving = Math.abs(tx - gx) + Math.abs(ty - gy) > 0.01;
  for (const d of dots) {
    if (apart) {
      d.vy += 1900 * dt; d.vx += (d.hx - d.x) * 26 * dt; d.vx *= 1 - 3 * dt;
      if (d.y + d.vy * dt >= d.floor) { d.y = d.floor; d.vy = Math.abs(d.vy) > 90 ? -d.vy * 0.28 : 0; d.vx *= 0.7; }
    } else {
      const k = 95, c = 13;
      d.vx += ((d.hx + sx - d.x) * k - d.vx * c) * dt; d.vy += ((d.hy + sy - d.y) * k - d.vy * c) * dt;
    }
    const ax = d.x - px, ay = d.y - py, far = Math.hypot(ax, ay);
    if (far < reach && far > 0.01) { const push = (1 - far / reach) * 5200 * dt / far; d.vx += ax * push; d.vy += ay * push; }
    d.x += d.vx * dt; d.y += d.vy * dt;
    if (!moving && Math.abs(d.vx) + Math.abs(d.vy) > 1.5) moving = true;
  }
  draw();
  frame = moving ? requestAnimationFrame(tick) : 0;
};
const wake = () => {
  if (reduced.matches) { dots.forEach((d) => { d.x = d.hx; d.y = apart ? d.floor : d.hy; d.vx = d.vy = 0; }); draw(); return; }
  if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
};
/** Knocks the dots away from a point. */
const knock = (x: number, y: number, force: number) => { if (!reduced.matches) for (const d of dots) { const ax = d.x - x, ay = d.y - y, far = Math.hypot(ax, ay) + 12; const f = force / (1 + (far / (14 * scale)) ** 2); d.vx += ax / far * f + (Math.random() - 0.5) * f * 0.5; d.vy += ay / far * f + (Math.random() - 0.5) * f * 0.5; } };

/* ── what it thinks of that ── */
const touch = matchMedia('(hover: none)').matches;
const say = (text: string, link?: { href: string; name: string }) => {
  said.textContent = text;
  if (link) { const a = document.createElement('a'); a.href = link.href; a.textContent = link.name; said.append(' ', a); }
};
const start = touch ? 'Go on, poke it. Or stroke it, if you’re nice.' : 'Go on, poke it. Or pet it, if you’re nice.';
let pokes = 0, busy = false, resting = 0, calm = 0;
const rest = () => { clearTimeout(resting); if (!busy) resting = window.setTimeout(() => { if (document.hidden) return rest(); aim('asleep'); say('zzz'); wake(); }, 16000); };
/** A page that does exist: a project or an article. */
const somewhere = async () => {
  try {
    const rows = ((await (await fetch('/search.json')).json()) as string[][]).filter((r) => r[0] === 'Projects' || r[0] === 'Writing');
    const r = rows[Math.floor(Math.random() * rows.length)];
    return { href: r[3], name: r[1] };
  } catch { return { href: '/projects/', name: 'Projects' }; }
};
const STEPS: [Mood, string][] = [
  ['cross', 'Really?'],
  ['ow', 'Ow.'],
  ['stare', `There are ${host.dataset.pages} pages here that do exist, you know.`],
  ['cry', 'I was a perfectly good error page.'],
];
const poke = async (x: number, y: number) => {
  if (busy) return;
  clearTimeout(calm); rest();
  if (mood === 'asleep') { aim('stare'); say('I’m up. I’m up.'); knock(x, y, 500); wake(); calm = window.setTimeout(() => { aim('flat'); wake(); }, 1600); return; }
  if (mood === 'fine') { pokes = 0; aim('flat'); say('Here we go again.'); knock(x, y, 700); wake(); return; }
  const step = STEPS[pokes++];
  if (step) { aim(step[0]); say(step[1]); knock(x, y, 620 + pokes * 130); wake(); return; }
  // that was one too many
  busy = true; pokes = 0;
  const page = somewhere();
  knock(x, y, 1500); fall(); say('Look what you did.'); wake();
  setTimeout(async () => { const link = await page; aim('fine'); say('Have a page that does exist:', link); wake(); busy = false; rest(); }, reduced.matches ? 900 : 2100);
};
button.addEventListener('click', (e) => {
  const b = button.getBoundingClientRect();
  // from the keyboard there is no point to go by: poke it between the eyes
  if (e.detail === 0) poke(W / 2, H / 2); else if (strokes < 60) poke(e.clientX - b.left, e.clientY - b.top);
  strokes = 0;
});

/* stroking: back and forth over it without pressing, or with a finger */
let strokes = 0, petted = 0, since = 0;
const move = (e: PointerEvent) => {
  const b = button.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
  if (px > -1e3) {
    const d = Math.abs(x - lx) + Math.abs(y - ly);
    if (e.pointerType === 'touch') strokes += d;
    // counts only if it keeps going
    if (e.timeStamp - since > 500) petted = 0;
    since = e.timeStamp; petted += d;
  }
  px = lx = x; py = ly = y;
  if (petted > W * (e.pointerType === 'touch' ? 1.5 : 2.6) && !busy && mood !== 'happy' && mood !== 'fine') {
    petted = 0; pokes = 0; clearTimeout(calm); aim('happy'); say('Oh. That’s nice, actually.');
    calm = window.setTimeout(() => { aim('flat'); say('Still not a page, though.'); wake(); }, 3600);
  }
  if (mood === 'asleep') { aim('flat'); say('What.'); }
  rest(); wake();
};
const gone = () => { px = py = -1e4; petted = 0; wake(); };
button.addEventListener('pointerdown', (e) => { strokes = 0; petted = 0; px = -1e4; move(e); });
button.addEventListener('pointermove', move);
button.addEventListener('pointerleave', gone);
button.addEventListener('pointercancel', gone);
button.addEventListener('pointerup', (e) => { if (e.pointerType === 'touch') gone(); });

/* ── go ── */
document.fonts.load("40px 'Redaction'").catch(() => {}).then(() => {
  fit(); say(start);
  // it arrives as dust and pulls itself together, looks at you, and lets you know
  if (!reduced.matches) { dots.forEach((d, i) => { d.x = hash(i, 1) * W; d.y = hash(i, 2) * H; }); wake(); }
  calm = window.setTimeout(() => { if (mood === 'flat' && !pokes) { aim('cross'); knock(left + 90 * scale, top + 5 * scale, 240); wake(); calm = window.setTimeout(() => { if (mood === 'cross' && !pokes) { aim('flat'); wake(); } }, 2200); } }, 1500);
  rest();
  let size = `${W} ${H}`;
  new ResizeObserver(() => { const next = `${button.clientWidth} ${button.clientHeight}`; if (next !== size) { size = next; fit(); wake(); } }).observe(button);
  new MutationObserver(() => { ink = getComputedStyle(host).color; draw(); }).observe(document.documentElement, { attributeFilter: ['data-theme'] });
});
