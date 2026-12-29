// /hire/: the buttons that lead further down the page send a submarine out of their dot. It drops into the water, the
// page dives with it, and at the section its lamp clears the water again. It then waits there, and takes you back up.
//
// The links stay ordinary links: without JavaScript, with reduced motion or with a modifier key they just jump.
// Any key, tap or scroll during the dive ends it at the section straight away.
//
// Everything on screen is worked out from one number, the time on the way down; going up runs it backwards.
// While the water is solid the page is moved in one step behind it, so nothing in between has to be drawn.
import { BAYER, clamp, hash, mix, pixel, smooth, type Sprite } from './pixels';
import { ANGLER, DIGITS, FISH, FRY, JELLY, SUB, WHALE } from './sprites';
import { reduced } from './ui';

const root = document.documentElement;
const POP = 430, PLUNGE = 560, LAND = 640;
const back = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
const out = (t: number) => 1 - (1 - t) ** 3;

let canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, image: ImageData, px: Uint32Array;
let W = 0, H = 0, cell = 4, rail = 0;
let sea = 0, foam = 0;
let running = false;
let trip: null | { link: HTMLElement; y0: number; x: number; y: number; section: HTMLElement; parked: HTMLButtonElement } = null;

const size = () => {
  const ratio = devicePixelRatio || 1;
  const wide = innerWidth >= 2300 ? 5 : innerWidth > 760 ? 4 : 3;
  return Math.max(1, Math.round(wide * ratio)) / ratio;
};
const setup = () => {
  canvas ??= Object.assign(document.createElement('canvas'), { className: 'dive' });
  canvas.setAttribute('aria-hidden', 'true');
  cell = size();
  W = canvas.width = Math.ceil(innerWidth / cell); H = canvas.height = Math.ceil(innerHeight / cell);
  canvas.style.cssText = `width:${W * cell}px;height:${H * cell}px`;
  rail = parseFloat(getComputedStyle(document.body).paddingLeft) / cell || 0;
  ctx = canvas.getContext('2d')!;
  image = ctx.createImageData(W, H);
  px = new Uint32Array(image.data.buffer);
  const dark = root.dataset.theme === 'dark';
  sea = pixel(dark ? '#050608' : '#14161c'); foam = pixel(dark ? '#e9e9e3' : '#f4f4f0');
};

/** The submarine at rest above the section's heading: a real button, drawn once and rocked by CSS. */
const drawing = () => {
  const c = document.createElement('canvas'), s = SUB[0];
  c.width = s.w * 2; c.height = s.h;
  const g = c.getContext('2d')!, d = g.createImageData(c.width, c.height), p = new Uint32Array(d.data.buffer);
  SUB.forEach((sub, f) => sub.at.forEach((v, i) => { p[((i / s.w) | 0) * c.width + f * s.w + (i % s.w)] = v === 1 ? foam : v === 2 ? sea : 0; }));
  g.putImageData(d, 0, 0);
  return c.toDataURL();
};
const park = (section: HTMLElement) => {
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'parked'; button.style.visibility = 'hidden';
  button.innerHTML = '<span class="parked-sub" aria-hidden="true"></span><span class="mono">Back up</span>';
  const s = SUB[0], sub = button.firstElementChild as HTMLElement;
  sub.style.cssText = `width:${s.w * cell}px;height:${s.h * cell}px;background-image:url(${drawing()})`;
  const title = section.querySelector<HTMLElement>('h2')!;
  section.style.position = 'relative';
  section.append(button);
  button.style.left = `${title.offsetLeft}px`;
  button.style.top = `${title.offsetTop - s.h * cell - 22}px`;
  button.addEventListener('click', () => { if (trip) go(true); });
  return button;
};

function go(up: boolean) {
  if (!trip || running) return;
  const { link, y0, section, parked } = trip;
  setup();
  const still = (y: number) => scrollTo({ top: y, behavior: 'instant' });
  const target = () => Math.min(root.scrollHeight - innerHeight, section.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0));
  let y1 = target();
  const spot = () => { const b = parked.firstElementChild!.getBoundingClientRect(); return { x: (b.left + b.width / 2) / cell, y: (b.top + b.height / 2 + scrollY - y1) / cell }; };
  const rest = spot();
  parked.style.visibility = 'hidden';

  const ox = trip.x / cell, oy = trip.y / cell;                       // the dot in the button
  const surface = Math.min(oy + 11, H * 0.86);                        // where the water stops rising
  const deep = 300 + 260 * clamp((y1 - y0) / 9000);                   // a longer way down takes a little longer
  const total = POP + PLUNGE + deep + LAND, landing = total - LAND;
  const ax = rail + (W - rail) * 0.42, ay = H * 0.42;                 // where the submarine sits on the way
  const metres = Math.max(24, Math.round((y1 - y0) / 40));
  const far = 1.9 * H, more = 7.4 * H * ((deep + LAND) / 1000) / 3;
  /** How far the camera has sunk. */
  const sunk = (t: number) => t < POP ? 0 : t < POP + PLUNGE ? far * ((t - POP) / PLUNGE) ** 2.2 : far + more * out(clamp((t - POP - PLUNGE) / (deep + LAND)));
  /** How far the page still has to come up to the section, in px. */
  const rise = (t: number) => 0.5 * innerHeight * (1 - out(clamp((t - landing) / LAND)));
  const reach = Math.hypot(W, H) + 40;

  const bubbles: { x: number; y: number; r: number; v: number }[] = [];
  let t = up ? total : 0, last = performance.now(), rush = 1, frame = 0, jumped = false;

  const put = (x: number, y: number, c: number) => { if (x >= 0 && y >= 0 && x < W && y < H) px[y * W + x] = c; };

  const draw = (now: number, dt: number) => {
    const cam = sunk(t), speed = (sunk(t + 8) - sunk(t - 8)) / 16 * 1000 * (up ? -1 : 1);
    const plunge = clamp((t - POP) / PLUNGE), land = clamp((t - landing) / LAND);
    const level = mix(H + 5, surface, out(clamp((t - 110) / (POP - 110)))) - cam;

    // the submarine
    let x: number, y: number, slope: number, scale = 1;
    if (t < POP) {
      const q = t / POP;
      x = ox + 12 * q; y = mix(oy, surface, q) - 76 * q * (1 - q);
      scale = Math.max(0.08, back(clamp(q * 1.5))); slope = mix(-0.35, 0.5, q);
    } else {
      // at the end it settles above the heading and rides up with the page, so it never covers the words
      const q = smooth(0, 1, plunge), down = smooth(0, 0.6, land), lag = rise(t) / cell;
      x = mix(mix(ox + 12, ax, q), rest.x, smooth(0, 0.9, land)); y = mix(mix(surface, ay, q) + 2 * Math.sin(now / 140) * q, rest.y + lag, down);
      slope = 0.5 * (1 - smooth(0.1, 0.8, land));
    }
    if (up) slope = -slope;
    const s = SUB[(now / 60 | 0) & 1];
    const nose = x + s.w / 2 * scale, noseY = y + 2 + slope * s.w / 2;

    // the lamp opens a hole in the water when it arrives
    const hole = land > 0 ? reach * land ** 2.3 : 0, rim = 46;
    const lit = (a: number, b: number, th: number) => hole > 0 && (hole - Math.hypot(a - nose, b - noseY)) / rim > th;

    // the water: darker with depth, light falling in from above
    px.fill(0);
    const waves = new Float32Array(W);
    for (let i = 0; i < W; i++) waves[i] = level + 1.7 * Math.sin(i * 0.085 + now / 170) + 1.1 * Math.sin(i * 0.19 - now / 110);
    for (let j = Math.max(0, Math.floor(level - 4)); j < H; j++) for (let i = Math.floor(rail); i < W; i++) {
      const below = j - waves[i];
      if (below < 0) continue;
      const th = BAYER[(j & 7) * 8 + (i & 7)];
      if (hole && lit(i, j, th)) continue;
      const w = clamp(below / (H * 0.95));
      let tone = 0.42 + 0.6 * w * w * (3 - 2 * w);
      if (w < 1) { const ray = Math.sin(i * 0.05 + j * 0.03 + now / 900) * Math.sin(i * 0.021 + j * 0.0126 - now / 1300); if (ray > 0) tone -= ray * 0.42 * (1 - w); }
      if (below < 2) px[j * W + i] = sea; else if (below < 3) px[j * W + i] = foam;
      else if (tone > th) px[j * W + i] = sea;
    }
    /** In the water, and not where the lamp has cleared it. */
    const wet = (a: number, b: number) => a >= rail && a < W && b >= 0 && b < H && b > waves[a] + 3 && !lit(a, b, BAYER[(b & 7) * 8 + (a & 7)]);
    const show = (d: Sprite, cx: number, cy: number, zoom: number, tone: number, lean = 0, flip = false) => {
      const w = Math.round(d.w * zoom), h = Math.round(d.h * zoom), x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2);
      for (let i = 0; i < w; i++) {
        const drop = Math.round((i - w / 2) * lean), sx = Math.min(d.w - 1, (i / zoom) | 0);
        for (let j = 0; j < h; j++) {
          const v = d.at[Math.min(d.h - 1, (j / zoom) | 0) * d.w + (flip ? d.w - 1 - sx : sx)];
          if (!v) continue;
          const a = x0 + i, b = y0 + j + drop;
          if (tone === 2) put(a, b, v === 1 ? foam : sea);
          else if (wet(a, b)) { if (v === 2) put(a, b, sea); else if (tone > BAYER[(b & 7) * 8 + (a & 7)]) put(a, b, foam); }
        }
      }
    };

    // small things in the water turn into lines as it goes faster
    const streak = Math.min(26, 1 + Math.abs(speed) * 0.012);
    if (t > POP) for (let i = 0; i < (W * H) / 900; i++) {
      const near = 0.35 + hash(i, 5) * 0.65, a = rail + hash(i, 1) * (W - rail) | 0, run = H * 1.3;
      const b = (((hash(i, 2) * run - cam * near) % run) + run) % run - 0.15 * H;
      for (let j = 0, n = streak * near; j < n; j++) if (wet(a, b + j | 0)) put(a, b + j | 0, foam);
    }

    // who lives there. They pass more slowly than the page does, or nobody would see them.
    const passed = cam - far, big = W > 200;
    if (t > POP + PLUNGE * 0.4) {
      const at = (yc: number, near: number) => yc * H - passed * near, wide = W - rail;
      show(WHALE, rail + wide * 0.7 - now / 90 % 40, at(big ? 0.86 : 0.8, 0.3), big ? 2 : 1, 0.38);
      show(JELLY, rail + wide * (big ? 0.16 : 0.2), at(1.02, 0.42) + 3 * Math.sin(now / 200), big ? 2 : 1, 0.8);
      for (let i = 0; i < 9; i++) show(FRY, rail + wide * 0.2 + hash(i, 3) * 44 + (now / 26) % 60, at(0.6, 0.5) + hash(i, 4) * 26, 1, 1);
      show(FISH, rail + wide * 0.86 - (now / 40) % 50, at(1.5, 0.55), big ? 2 : 1, 1, 0, true);
      show(FISH, rail + wide * 0.12 + (now / 40) % 50, at(1.75, 0.6), 1, 1);
      show(ANGLER, rail + wide * (big ? 0.66 : 0.72), at(2.05, 0.6), big ? 2 : 1, 1, 0, true);
    }

    // bubbles from the propeller
    const tail = x - s.w / 2 * scale;
    if (t > POP * 0.9 && land < 0.9 && bubbles.length < 90) for (let i = 0; i < 2; i++) bubbles.push({ x: tail + Math.random() * 4 - 3, y: y + 3 - slope * s.w / 2 + Math.random() * 6 - 3, r: Math.random() * 3 | 0, v: 26 + Math.random() * 60 });
    for (const b of bubbles) {
      b.y -= (b.v + speed * 0.12) * dt; b.x += Math.sin(now / 90 + b.v) * 0.25;
      const a = b.x | 0, c = b.y | 0;
      if (!wet(a, c)) continue;
      if (b.r === 0) put(a, c, foam);
      else for (let i = -b.r; i <= b.r; i++) for (let j = -b.r; j <= b.r; j++) if (Math.round(Math.hypot(i, j)) === b.r) put(a + i, c + j, foam);
    }

    // splash, in ink over the page and in light over the water
    const since = (t - POP * 0.9) / 1000;
    if (since > 0 && since < 0.62) for (let i = 0; i < 34; i++) {
      const a = ox + 12 + (hash(i, 7) - 0.5) * 150 * since + (hash(i, 9) - 0.5) * 16 | 0, b = surface - cam - (40 + hash(i, 8) * 90) * since + 230 * since * since | 0;
      if (b < level + 1) for (let k = 0; k < 4; k++) if (i % 3 || !k) put(a + (k & 1), b + (k >> 1), sea);
    }

    // depth gauge
    if (t > POP) {
      const edge = W - (big ? 9 : 5);
      for (let k = Math.floor(cam / 6); k * 6 - cam < H; k++) { const b = Math.round(k * 6 - cam); for (let i = 0; i < (k % 5 ? 3 : 7); i++) if (wet(edge + 5 - i, b)) put(edge + 5 - i, b, foam); }
      const text = `-${Math.round(metres * clamp(cam / (far + more)))}m`, b0 = Math.round(ay) - 2;
      [...text].forEach((c, n) => DIGITS[c].split(' ').forEach((row, j) => [...row].forEach((v, i) => { const a = edge - 6 - (text.length - n) * 4 + i; if (wet(a, b0 + j)) put(a, b0 + j, v === 'o' ? foam : sea); })));
    }

    // the beam, then the submarine over everything
    const glow = smooth(0.5, 1, plunge) * (1 - smooth(0, 0.5, land));
    if (glow > 0) for (let i = 2; i < 74; i++) for (let j = -Math.ceil(i * 0.42); j <= i * 0.42; j++) {
      const a = nose + i | 0, b = noseY + i * slope + j | 0;
      if (0.62 * glow * (1 - i / 74) * (1 - (j / (i * 0.42 + 1)) ** 2) > BAYER[(b & 7) * 8 + (a & 7)] && wet(a, b)) put(a, b, foam);
    }
    show(s, x, y, scale, 2, slope);
    ctx.putImageData(image, 0, 0);
  };

  const place = () => {
    if (t <= POP) still(y0);
    else if (t < POP + PLUNGE) still(y0 + sunk(t) * cell);
    else {
      // behind solid water: go to the other end
      if (!jumped) { jumped = true; still(y1); y1 = target(); }
      still(y1 - rise(t));
    }
  };

  const end = () => {
    cancelAnimationFrame(frame);
    stopWatching();
    canvas.remove();
    root.classList.remove('diving');
    running = false;
    dispatchEvent(new CustomEvent('tab', { detail: '' }));
  };
  const finish = () => {
    if (up) {
      still(y0); end();
      parked.remove(); trip = null;
      history.replaceState(history.state, '', location.pathname + location.search);
      link.focus({ preventScroll: true });
      return;
    }
    y1 = target(); still(y1); end();
    parked.style.visibility = '';
  };
  const tick = (now: number) => {
    const ms = Math.min(50, Math.max(0, now - last)) * rush;
    last = now;
    t += up ? -ms * 1.15 : ms;
    if (up ? t <= 0 : t >= total) return finish();
    place(); draw(now, ms / 1000);
    frame = requestAnimationFrame(tick);
  };

  // someone who scrolls, taps or types wants to be there already
  const hurry = () => {
    if (rush > 1) return finish();
    rush = 2.4;
    if (up) t = Math.min(t, POP + PLUNGE * 0.9); else t = Math.max(t, landing);
  };
  const born = performance.now();
  const sign = (e: Event) => { if (performance.now() - born > 60 && !(e as KeyboardEvent).repeat) { if (e.type === 'wheel' || e.type === 'touchmove') e.preventDefault(); hurry(); } };
  const signs = ['wheel', 'touchstart', 'touchmove', 'pointerdown', 'keydown'];
  const stop = () => { end(); parked.style.visibility = ''; };
  signs.forEach((n) => addEventListener(n, sign, { passive: false }));
  addEventListener('resize', finish); addEventListener('popstate', stop);
  const stopWatching = () => { signs.forEach((n) => removeEventListener(n, sign)); removeEventListener('resize', finish); removeEventListener('popstate', stop); };

  document.body.append(canvas);
  root.classList.add('diving');
  running = true;
  dispatchEvent(new CustomEvent('tab', { detail: 'sub' }));
  frame = requestAnimationFrame(tick);
}

document.addEventListener('click', (e) => {
  const link = (e.target as Element).closest<HTMLAnchorElement>('a[href="#start"], a[href="#work"]');
  if (!link || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || reduced.matches) return;
  const section = document.querySelector<HTMLElement>(link.hash);
  // only for going down, and only when there is some way to go
  if (!section || section.getBoundingClientRect().top < innerHeight * 0.6) return;
  // (analytics may have cancelled the click already, to report it first: the dive goes ahead either way)
  e.preventDefault();
  if (running) return;
  trip?.parked.remove();
  cell = size();
  // the address first, so the browser's back button returns to this spot
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  const b = link.getBoundingClientRect(), dot = link.classList.contains('btn') ? parseFloat(getComputedStyle(link.querySelector('.btn-bg')!, '::before').left) + 4 : b.width / 2;
  setup();
  trip = { link, y0: scrollY, x: b.left + dot, y: b.top + b.height / 2, section, parked: park(section) };
  go(false);
  // the keyboard and screen readers carry on from the section
  const title = section.querySelector<HTMLElement>('h2')!;
  title.tabIndex = -1; title.focus({ preventScroll: true });
});
