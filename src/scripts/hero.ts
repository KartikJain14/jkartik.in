// The hero: two portraits printed as fine dots in one ink, "build" and "break".
//   · the first prints in from the top once
//   · switching sides cuts the print into blocks that shuffle and land as the other portrait
//   · near the pointer (or a finger) the dots open up and the real photo shows through
// One canvas over the photo, one pixel per dot, scaled up crisply. It only runs while something is changing.
import { morph } from './morph';
import { BAYER, clamp, hash, pixel, smooth } from './pixels';
import { reduced } from './ui';

const root = document.documentElement;

const hero = document.querySelector<HTMLElement>('.hero')!;
const canvas = hero.querySelector('canvas')!;
const ctx = canvas.getContext('2d')!;
const photos = [...hero.querySelectorAll<HTMLImageElement>('.hero-photo')];
const setting = (name: string) => getComputedStyle(root).getPropertyValue(name).trim();

/** One portrait: the grey copy it is printed from, and the finished print (1 = ink) at the current size. */
interface Portrait { tone: HTMLImageElement; ready: Promise<void>; print: Uint8Array }
const portraits: Portrait[] = [];
const portrait = (i: number) => (portraits[i] ??= (() => {
  const tone = new Image();
  const ready = new Promise<void>((done, fail) => { tone.onload = () => done(); tone.onerror = fail; });
  tone.src = photos[i].dataset.tone!;
  return { tone, ready, print: new Uint8Array(0) };
})());

let cell = 2, w = 0, h = 0, left = 0, top = 0, block = 20, k = 1;
let image: ImageData, pixels = new Uint32Array(0);
let paper = 0, ink = 0, dark = false;
let printed = reduced.matches ? 1 : 0;
let from = 0, to = 0, turn = 1, flinch = false;
let open = 0, openTo = 0, mx = 0, my = 0, cx = 0, cy = 0;
let frame = 0, last = 0, started = false;
// how large the opening is (--brush), whether the finished print is on the canvas, and the part the pointer opened last
let brushSize = 1, settled = false, opened: [number, number, number, number] | null = null;

const colours = () => {
  paper = pixel(setting('--paper')); ink = pixel(setting('--accent')); dark = root.dataset.theme === 'dark';
};

// Error diffusion (Atkinson): each dot hands the part of the grey it couldn't show to its neighbours, which keeps
// eyes, glasses and hair sharp at this size. Behind the person: a light ordered screen, denser towards the edges.
const print = (p: Portrait) => {
  const { naturalWidth: tw, naturalHeight: th } = p.tone;
  const box = hero.getBoundingClientRect(), at = shown().getBoundingClientRect();
  k = Math.max(at.width / tw, at.height / th) / cell;
  const source = document.createElement('canvas');
  source.width = w; source.height = h;
  const s = source.getContext('2d', { willReadFrequently: true })!;
  s.imageSmoothingQuality = 'high';
  // the same crop as object-position in pages/index.astro, so the photo sits exactly under its print
  s.drawImage(p.tone, (at.left - box.left - left) / cell + (at.width / cell - tw * k) / 2, (at.top - box.top - top) / cell + (at.height / cell - th * k) * 0.06, tw * k, th * k);
  const data = s.getImageData(0, 0, w, h).data;
  const light = new Float32Array(w * h + 2 * w + 2);
  for (let i = 0; i < w * h; i++) light[i] = data[i * 4] / 255;
  const out = (p.print = new Uint8Array(w * h));
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    if (data[i * 4 + 3] < 128) {
      const away = Math.hypot((x / w - 0.5) * 1.1, y / h - 0.3);
      out[i] = 0.03 + 0.24 * smooth(0.2, 0.85, away) > BAYER[(y & 7) * 8 + (x & 7)] ? 1 : 0;
      continue;
    }
    const lit = light[i] > 0.5 ? 1 : 0, rest = (light[i] - lit) / 8;
    out[i] = dark ? lit : 1 - lit;
    if (x < w - 1) { light[i + 1] += rest; light[i + w + 1] += rest; }
    if (x < w - 2) light[i + 2] += rest;
    if (x) light[i + w - 1] += rest;
    light[i + w] += rest; light[i + 2 * w] += rest;
  }
};
const shown = () => photos.find((p) => !p.hidden)!;

const measure = () => {
  const box = hero.getBoundingClientRect(), p = shown().getBoundingClientRect();
  // styles/design.css sets the dot size. It is rounded to whole screen pixels, or the pattern would shimmer.
  const ratio = devicePixelRatio || 1;
  cell = Math.max(1, Math.round((parseFloat(setting('--dot')) || 2) * ratio)) / ratio;
  left = Math.floor((p.left - box.left) * ratio) / ratio; top = Math.floor((p.top - box.top) * ratio) / ratio;
  // never zero: a hidden or collapsed frame would make the canvas calls throw
  w = canvas.width = Math.max(1, Math.ceil((p.right - box.left - left) / cell));
  h = canvas.height = Math.max(1, Math.ceil((p.bottom - box.top - top) / cell));
  Object.assign(canvas.style, { left: `${left}px`, top: `${top}px`, width: `${w * cell}px`, height: `${h * cell}px` });
  block = Math.max(8, Math.round(Math.max(22, p.width / 17) / cell));
  image = ctx.createImageData(w, h);
  pixels = new Uint32Array(image.data.buffer);
  brushSize = parseFloat(setting('--brush')) || 1; settled = false; opened = null;
  portraits.forEach((q) => { if (q.tone.naturalWidth) print(q); });
};

const draw = () => {
  const old = portraits[from].print, next = portraits[to].print;
  const front = printed * (h + 40);
  // wide enough for the whole face, hair to chin, when the pointer is on it. --brush makes it larger or smaller.
  const brush = k * brushSize * open, clear = 178 * brush, edge = 250 * brush;
  // once the print is finished only the part around the pointer changes: that part is redrawn, where it was and where it is
  const done = printed === 1 && turn === 1;
  const here: typeof opened = edge ? [Math.max(0, Math.floor(cx - edge)), Math.max(0, Math.floor(cy - edge)), Math.min(w, Math.ceil(cx + edge) + 1), Math.min(h, Math.ceil(cy + edge) + 1)] : null;
  const both = [opened, here].filter((b) => b !== null), some = done && settled;
  const x0 = some ? Math.min(w, ...both.map((b) => b[0])) : 0, y0 = some ? Math.min(h, ...both.map((b) => b[1])) : 0;
  const x1 = some ? Math.max(0, ...both.map((b) => b[2])) : w, y1 = some ? Math.max(0, ...both.map((b) => b[3])) : h;
  opened = here; settled = done;
  if (x1 <= x0 || y1 <= y0) return;
  const cols = Math.ceil(w / block), rows = Math.ceil(h / block), n = cols * rows;
  const dx = new Int16Array(n), dy = new Int16Array(n), thin = new Float32Array(n), late = new Uint8Array(n).fill(1);
  // a flinch: the blocks only twitch, and a few of them let the other portrait through
  const force = flinch ? 0.2 : 1, beneath = flinch ? portraits[1].print : next;
  if (turn < 1) for (let i = 0; i < n; i++) {
    const x = i % cols, y = (i / cols) | 0, a = hash(x, y), b = hash(y + 9, x + 3);
    const away = Math.hypot(x / cols - 0.5, (y / rows - 0.3) * 0.8);
    const q = clamp((turn - 0.4 * clamp(away * 0.9 + a * 0.35)) / 0.6), up = Math.sin(Math.PI * q);
    dx[i] = Math.round((a - 0.5) * up * force * 260 / cell); dy[i] = Math.round((b - 0.4) * up * force * 190 / cell);
    if (flinch) late[i] = a < 0.2 && up > 0.5 ? 2 : 1; else { thin[i] = b < 0.4 ? up * 0.9 : 0; late[i] = q < 0.5 ? 0 : 1; }
  }
  for (let y = y0; y < y1; y++) {
    const row = ((y / block) | 0) * cols;
    for (let x = x0, i = y * w + x0; x < x1; x++, i++) {
      const t = BAYER[(y & 7) * 8 + (x & 7)];
      if (edge && t < (edge - Math.hypot(x - cx, y - cy)) / (edge - clear)) { pixels[i] = 0; continue; }
      let on: number;
      if (turn < 1) {
        const c = row + ((x / block) | 0);
        // past an edge the picture is mirrored, so no stripes appear there
        let sx = Math.abs(x + dx[c]), sy = Math.abs(y + dy[c]);
        if (sx >= w) sx = Math.max(0, 2 * w - 2 - sx);
        if (sy >= h) sy = Math.max(0, 2 * h - 2 - sy);
        on = thin[c] > t ? 0 : (late[c] === 2 ? beneath : late[c] ? next : old)[sy * w + sx];
      } else on = next[i];
      pixels[i] = on && y <= front - t * 40 ? ink : paper;
    }
  }
  ctx.putImageData(image, 0, 0, x0, y0, x1 - x0, y1 - y0);
};

const tick = (now: number) => {
  // a frame can be stamped earlier than the event that asked for it. Counted as negative time, that turned the opening
  // around the pointer inside out and showed the whole photo for one frame.
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000 || 0.016));
  last = now;
  const ease = (rate: number) => 1 - Math.exp(-dt * rate);
  printed = Math.min(1, printed + dt / 0.9);
  turn = Math.min(1, turn + dt / (flinch ? 0.6 : 0.95));
  if (turn === 1) flinch = false;
  open += (openTo - open) * ease(11);
  if (open < 0.01 && !openTo) open = 0;
  cx += (mx - cx) * ease(16); cy += (my - cy) * ease(16);
  if (reduced.matches) { printed = turn = 1; open = openTo; cx = mx; cy = my; }
  if (turn > 0.5) photos.forEach((p, i) => { p.hidden = i !== to; });
  draw();
  const busy = printed < 1 || turn < 1 || Math.abs(openTo - open) > 0.01 || (openTo > 0 && Math.hypot(mx - cx, my - cy) > 0.3);
  frame = busy ? requestAnimationFrame(tick) : 0;
};
const wake = () => { if (started && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };

portrait(0).ready.then(() => {
  // the canvas is only laid out once it has its size and place, so nothing on the page moves
  colours(); measure(); draw();
  started = true;
  hero.classList.add('ready');
  // on the first page of a session, wait for the sheet of ink to lift
  if (!reduced.matches && root.classList.contains('first-visit')) setTimeout(wake, 1020); else wake();
  // the other portrait is fetched once this one is up. Not on a slow or metered connection: there it waits for a press
  const net = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (!net?.saveData && !/2g|3g/.test(net?.effectiveType ?? '')) setTimeout(() => { other().catch(() => {}); }, 1800);

  new MutationObserver(() => { colours(); measure(); draw(); }).observe(root, { attributeFilter: ['data-theme'] });
  let size = '';
  new ResizeObserver(() => {
    const next = `${hero.offsetWidth} ${hero.offsetHeight} ${devicePixelRatio}`;
    if (size && next !== size) { measure(); draw(); }
    size = next;
  }).observe(hero);

  let closing = 0;
  const close = () => { openTo = 0; wake(); };
  const point = (e: PointerEvent) => {
    clearTimeout(closing);
    const b = canvas.getBoundingClientRect();
    mx = (e.clientX - b.left) / cell; my = (e.clientY - b.top) / cell;
    const over = mx > 0 && mx < w && my > 0 && my < h && !(e.target as Element).closest('a, button');
    if (over && openTo === 0) { cx = mx; cy = my; }
    openTo = over ? 1 : 0;
    wake();
  };
  hero.addEventListener('pointermove', point);
  hero.addEventListener('pointerdown', point);
  // after a tap the photo stays for a moment, so it can be seen without a finger on it
  hero.addEventListener('pointerleave', (e) => { clearTimeout(closing); if (e.pointerType === 'touch' && openTo) closing = window.setTimeout(close, 1600); else close(); });
  hero.addEventListener('pointercancel', () => { clearTimeout(closing); close(); });
}, () => { /* without the grey copy the photo itself stays, as it does without scripts */ hero.classList.add('ready'); canvas.remove(); });
const colour = () => { photos[1].loading = 'eager'; };
const other = async () => {
  const p = portrait(1);
  await p.ready;
  if (!p.print.length && started) print(p);
};

/* build / break */
const buttons = [...hero.querySelectorAll<HTMLButtonElement>('[data-side]')];
const lists = [...hero.querySelectorAll<HTMLElement>('[data-list]')];
// the name breaks into its pixels and lands in Redaction's coarsest cut, and the other way round
const name = hero.querySelector('h1')!;
const plain = setting('--name').replace(/['"]/g, ''), worn = 'Redaction 70';
let side = 'build';
const choose = async (next: string) => {
  if (next === side) return;
  side = next;
  settle();
  buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.side === side)));
  lists.forEach((l) => l.classList.toggle('off', l.dataset.list !== side));
  const target = side === 'break' ? 1 : 0;
  document.fonts.load(`40px '${worn}'`, 'Kartik Jain').catch(() => []).then(() => {
    if (side === next) morph(name, () => { name.style.fontFamily = target ? `'${worn}', '${plain}', var(--display)` : ''; }, target ? 1 : 0.7);
  });
  colour();
  try { await other(); } catch { return; }
  if (flinch) { flinch = false; turn = 1; }
  if (side !== next || !started || to === target) return;
  // changed again half way: run back from where it is
  if (turn < 1) { [from, to] = [to, from]; turn = 1 - turn; } else { from = to; to = target; turn = 0; }
  openTo = 0;
  wake();
};
buttons.forEach((b) => { b.addEventListener('click', () => choose(b.dataset.side!)); b.addEventListener('pointerenter', colour, { once: true }); b.addEventListener('focus', colour, { once: true }); });

/* "break" asks to be pressed: every few seconds the word hops, and the portrait flinches where it lands. It stops for
   good once either word has been pressed, and after five tries. */
const word = buttons.find((b) => b.dataset.side === 'break')!;
let hops = 0, waiting = 0;
const settle = () => { hops = 99; clearTimeout(waiting); word.classList.remove('hop'); try { sessionStorage.setItem('broke', '1'); } catch {} };
const hop = () => {
  if (hops >= 5 || reduced.matches) return;
  waiting = window.setTimeout(hop, 6800);
  const b = word.getBoundingClientRect();
  if (document.hidden || b.bottom < 0 || b.top > innerHeight || openTo || turn < 1 || word.matches(':hover, :focus-visible')) return;
  hops++;
  word.classList.add('hop');
  setTimeout(() => word.classList.remove('hop'), 1300);
  setTimeout(() => { if (side === 'build' && hops < 99 && started && turn === 1 && portraits[1]?.print.length) { from = to; turn = 0; flinch = true; wake(); } }, 400);
};
let pressed = false;
try { pressed = !!sessionStorage.getItem('broke'); } catch {}
if (!pressed) waiting = window.setTimeout(hop, root.classList.contains('first-visit') ? 4200 : 2800);
lists.forEach((l) => l.classList.toggle('off', l.dataset.list !== side));
