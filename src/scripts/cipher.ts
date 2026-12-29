// The security card on /hire/: a padlock made of scrambled text. The text is the list of findings from
// data/disclosures.ts. A band of colour runs over the lock; under the pointer, or in the middle of a phone's
// screen, the lock opens and the text around it becomes readable. It only runs while it is on screen.
import { clamp, hash, mix, smooth } from './pixels';
import { reduced } from './ui';

const LOCK = `
...######...
..##....##..
..##....##..
..##....##..
..##....##..
############
############
#####..#####
####....####
#####..#####
#####..#####
############
############`.trim().split('\n');
const SHACKLE = 5;
const COLOURS = [[235, 95, 87], [245, 139, 87], [250, 195, 95], [145, 200, 130], [130, 170, 220], [155, 130, 200], [200, 130, 180]];
const NOISE = '01<>/\\|=+*#%&$?!:;[]{}~^x7f3ac9e';
// the pixel font's own size: 11 px, on a 7 × 14 grid
const CW = 7, CH = 14;
/** The rainbow at a point, brightened a little so it reads on ink. */
const tint = (at: number) => {
  const n = COLOURS.length, i = ((at % n) + n) % n, a = COLOURS[i | 0], b = COLOURS[((i | 0) + 1) % n], f = i % 1;
  return `rgb(${a.map((v, k) => Math.round(mix(v, b[k], f))).join(' ')})`;
};

document.querySelectorAll<HTMLCanvasElement>('[data-cipher]').forEach((canvas) => {
  const g = canvas.getContext('2d')!, box = canvas.parentElement!, card = canvas.closest('li')!;
  const text = (JSON.parse(canvas.dataset.cipher!) as string[]).join('   ') + '   ';
  let cols = 0, rows = 0, x0 = 0, y0 = 0, on = 0, open = 0, mx = -99, my = -99, last = 0, timer = 0;

  const fit = () => {
    const ratio = devicePixelRatio || 1, w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return false;
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.font = "11px 'Departure Mono', monospace"; g.textBaseline = 'top';
    cols = Math.floor(w / CW); rows = Math.floor(h / CH);
    x0 = Math.round((w - cols * CW) / 2); y0 = Math.round((h - rows * CH) / 2);
    return true;
  };
  const draw = (now: number) => {
    if (!cols && !fit()) return;
    const t = now / 1000, beat = Math.floor(t * 9);
    g.clearRect(0, 0, canvas.width, canvas.height);
    const left = Math.round(cols / 2) - 12, top = Math.round((rows - LOCK.length) / 2) + 1;
    const lift = Math.round(open * 2), midX = cols / 2, midY = rows / 2;
    // at rest a band of colour passes over every few seconds. Open, the whole lock is in colour.
    const band = ((t * 0.42) % 1.9) * (cols + rows * 2) - rows;
    const style = getComputedStyle(canvas), base = style.color, slab = style.getPropertyValue('--slab');
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const lx = (c - left) >> 1, ly = r - top;
      let lock = false;
      if (lx >= 0 && lx < 12 && c >= left) {
        if (ly >= SHACKLE && ly < LOCK.length) lock = LOCK[ly][lx] === '#';
        // the shackle lifts, and its right leg comes free
        const sy = ly + lift;
        if (!lock && sy >= 0 && sy < SHACKLE + (lx < 6 ? lift : 0)) lock = LOCK[Math.min(sy, SHACKLE - 1)][lx] === '#';
      }
      const seed = hash(c, r), word = text[(c + r * 23) % text.length];
      // readable near the pointer, and outwards from the lock as it opens
      const near = Math.hypot((c - mx) * CW, (r - my) * CH), away = Math.hypot((c - midX) * CW, (r - midY) * CH);
      const plain = clamp(smooth(74, 40, near) * on + (open * 1.7 - away / 260 - seed * 0.35 > 0.12 ? 1 : 0));
      const char = plain > seed * 0.9 && !lock ? word : NOISE[Math.floor(hash(c + 31, r + Math.floor(beat * (0.3 + seed * 0.7) + seed * 40)) * NOISE.length)];
      if (char === ' ' && !lock) continue;
      const slant = c + r * 2, lit = clamp(1 - Math.abs(slant - band) / 9);
      if (lock) {
        // open: solid colour with the text cut out of it
        const solid = open > seed * 0.8;
        g.globalAlpha = 1; g.fillStyle = solid || lit > 0.05 ? tint(slant * 0.16 - t * 4) : base;
        if (solid) { g.fillRect(x0 + c * CW, y0 + r * CH, CW, CH); g.fillStyle = slab; }
      } else { g.globalAlpha = plain > seed * 0.9 ? 0.62 : 0.2 + 0.5 * lit; g.fillStyle = lit > 0.05 && plain < 0.5 ? tint(slant * 0.16 - t * 4) : base; }
      g.fillText(char, x0 + c * CW, y0 + r * CH + 1);
    }
    g.globalAlpha = 1;
  };

  // about 24 pictures a second while it opens or closes, 10 while it only flickers
  const tick = (now: number) => {
    timer = requestAnimationFrame(tick);
    if (now - last < (on || (open > 0 && open < 1) ? 40 : 100)) return;
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    const lit = !!canvas.closest('.lit');
    open = clamp(open + (on || lit ? dt / 0.55 : -dt / 0.4));
    draw(now);
  };
  let seen = false;
  const run = () => {
    cancelAnimationFrame(timer);
    if (!seen) return;
    if (reduced.matches) { open = on; draw(0); } else timer = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(canvas);
  new ResizeObserver(() => { if (fit()) draw(performance.now()); }).observe(box);
  card.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const b = canvas.getBoundingClientRect();
    mx = (e.clientX - b.left - x0) / CW; my = (e.clientY - b.top - y0) / CH;
    if (!on) { on = 1; if (reduced.matches) run(); }
  });
  const leave = () => { on = 0; if (reduced.matches) run(); };
  card.addEventListener('pointerleave', leave);
  card.addEventListener('focusin', () => { on = 1; if (reduced.matches) run(); });
  card.addEventListener('focusout', leave);
  document.fonts.load("11px 'Departure Mono'").catch(() => {}).then(() => { cols = 0; if (seen) draw(performance.now()); });
});
