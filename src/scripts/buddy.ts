// The face in the footer. It watches the pointer (or the last place a finger touched), keeps Mumbai hours, and doesn't
// like being poked: it complains, glares, looks the other way, lets its glasses flash and in the end runs off.
// Left alone, it forgets about it. It draws only when something about it changes.
import { FACE } from '../data/face.mjs';
import { finePointer, reduced } from './ui';

const host = document.querySelector<HTMLElement>('[data-now]')!, button = host.querySelector('button')!, canvas = host.querySelector('canvas')!;
const time = host.querySelector<HTMLElement>('.now-time')!, said = host.querySelector<HTMLElement>('.now-said')!;
const g = canvas.getContext('2d')!;
g.fillStyle = getComputedStyle(host).color;

/* ── drawing: the usual face with other eyes and another mouth ── */
type Mood = 'awake' | 'ow' | 'cross' | 'away' | 'shades' | 'happy' | 'asleep' | 'startled';
const BASE = FACE.trim().split('\n').map((row: string) => [...row].map((c) => c === '#'));
const LENS = [7, 18], TOP = 16;                                              // the inside of each lens: 7 wide, 4 high
const EYES: Partial<Record<Mood | 'blink', string[]>> = {                    // the left one; the right one mirrors it
  blink: ['.......', '.......', '.#####.', '.......'],
  asleep: ['.......', '.......', '.#####.', '.......'],
  ow: ['##.....', '..###..', '..###..', '##.....'],
  happy: ['.......', '..###..', '.#...#.', '.......'],
  shades: ['####.##', '###.###', '##.####', '#.#####'],                     // the light catches the glasses
};
const MOUTHS: Record<string, string[]> = {                                   // 10 wide, from column 11, row 22
  smile: ['#........#', '.########.'],
  flat: ['..........', '##########'],
  sulk: ['..........', '.########.', '#........#'],
  ow: ['..........', '##..##..##', '..##..##..'],
  oh: ['..........', '...####...', '...#..#...', '...####...'],
};
const MOUTH: Record<Mood, string> = { awake: 'smile', ow: 'ow', cross: 'sulk', away: 'flat', shades: 'flat', happy: 'smile', asleep: 'oh', startled: 'oh' };

let mood: Mood = 'awake', shut = false, vein = false, drawn = '';
let px = NaN, py = NaN;                                                       // the pointer, if there is one
/** How far one eye has turned, in dots: each looks at the pointer for itself, so up close it goes cross-eyed. */
const gaze = (eye: number) => {
  if (Number.isNaN(px) || mood === 'startled') return [0, 0];
  const b = button.getBoundingClientRect(), x = px - b.left - ((LENS[eye] + 3.5) / 32) * b.width, y = py - b.top - ((TOP + 2) / 32) * b.height;
  if (mood === 'away') return [x > 0 ? -2 : 2, 0];
  const far = Math.max(Math.hypot(x, y), 26);
  return [Math.round((x / far) * 2.2), Math.round((y / far) * 1.3)];
};
const draw = () => {
  const turn = [gaze(0), gaze(1)], now = [mood, shut, vein, turn].join();
  if (now === drawn) return;
  drawn = now;
  const on = BASE.map((row) => [...row]);
  const stamp = (rows: string[], x: number, y: number, mirror = false) => rows.forEach((row, j) => [...row].forEach((c, i) => { on[y + j][x + (mirror ? row.length - 1 - i : i)] = c === '#'; }));
  stamp(Array(4).fill('.'.repeat(10)), 11, 22); stamp(MOUTHS[MOUTH[mood]], 11, 22);
  const lids = EYES[shut && (mood === 'awake' || mood === 'cross' || mood === 'away') ? 'blink' : mood];
  LENS.forEach((x, eye) => {
    stamp(lids ?? Array(4).fill('.......'), x, TOP, eye === 1 && mood !== 'shades');
    if (lids) return;
    // a brow that comes down towards the nose
    if (mood === 'cross') stamp(['..#####'], x, TOP, eye === 1);
    const [ox, oy] = turn[eye], ex = [10, 20][eye] + ox, ey = 17 + (mood === 'cross' ? 1 : oy);
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) on[ey + j][ex + i] = true;
  });
  if (vein) for (let i = 0; i < 5; i++) on[2][27 + i] = on[i][29] = true;
  if (mood === 'asleep') ['####', '..#.', '.#..', '####'].forEach((row, j) => [...row].forEach((c, i) => { on[j][28 + i] = c === '#'; }));
  g.clearRect(0, 0, 32, 32);
  on.forEach((row, y) => row.forEach((ink, x) => { if (ink) g.fillRect(x, y, 1, 1); }));
};

/* ── the time where I am. The face sleeps when Mumbai does ── */
const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
let night = false, usual: Mood = 'awake';
const tell = () => {
  const text = clock.format(new Date()), hour = +text.slice(0, 2), was = usual;
  night = hour >= 1 && hour < 8; usual = night ? 'asleep' : 'awake';
  if (mood === was) mood = usual;
  time.textContent = `${text} in Mumbai`; host.hidden = false; draw();
};

/* ── what it thinks of being poked ── */
let pokes = 0, hops = 0, spot = 0, hopped = 0, running = false, calm = 0, quiet = 0, settle = 0;
const say = (text: string, ms = 2600) => {
  said.textContent = text; time.hidden = true;
  clearTimeout(quiet); quiet = window.setTimeout(() => { said.textContent = ''; time.hidden = false; }, ms);
};
const go = (x: number) => { spot = x; host.style.translate = x ? `${x}px 0` : ''; };
const forgive = (ms: number) => { clearTimeout(calm); calm = window.setTimeout(() => { mood = usual; vein = running = false; pokes = hops = 0; go(0); draw(); }, ms); };
const STEPS: [Mood, string][] = [
  ['awake', 'Hey.'],
  ['cross', 'That’s my face.'],
  ['cross', 'Stop that.'],
  ['away', 'Fine. I’m not looking.'],
  ['shades', 'I’ve reported bugs for less.'],
  ['cross', finePointer.matches ? 'Catch me, then.' : 'That’s it. I’m leaving.'],
];
/** Somewhere else on the line, as far from where it is as there is room for. */
const hop = () => {
  const row = host.parentElement!, from = host.offsetParent!.getBoundingClientRect().left + host.offsetLeft;
  const before = host.previousElementSibling!.getBoundingClientRect(), sameLine = before.bottom > host.getBoundingClientRect().top + 8;
  // room for what it says now, and for what it may say next in the same place
  const words = said.parentElement!.offsetWidth, short = Math.max(118, said.getBoundingClientRect().width);
  // on a computer the face is at the end of the line and runs back along it, on a phone it is at the start and runs forward
  const room = finePointer.matches && sameLine ? from + words - short - before.right - 28
    : row.getBoundingClientRect().right - parseFloat(getComputedStyle(row).paddingRight) - from - button.offsetWidth - 16 - short;
  const far = Math.max(0, room), way = finePointer.matches && sameLine ? -1 : 1;
  spot = Math.abs(spot) > far / 2 ? 0 : Math.round(way * far * (0.75 + Math.random() * 0.25));
  go(spot); hopped = performance.now();
};
const flinch = (then: Mood) => {
  mood = 'ow'; draw(); clearTimeout(settle);
  settle = window.setTimeout(() => { mood = then; draw(); }, 280);
  if (!reduced.matches) canvas.animate([{ translate: '0 0' }, { translate: '-6px 2px' }, { translate: '5px -2px' }, { translate: '-3px 0' }, { translate: '0 0' }], { duration: 260, easing: 'steps(6)' });
};
button.addEventListener('click', () => {
  if (night) { flinch('startled'); say(`It’s ${clock.format(new Date())} here. I was asleep.`); forgive(3200); return; }
  if (running) { running = false; vein = false; flinch('happy'); say('Okay. You win.'); forgive(3200); return; }
  const [next, words] = STEPS[pokes++];
  vein = pokes === 3 || pokes === STEPS.length;
  flinch(next); say(words);
  if (pokes === STEPS.length) { running = true; hops = 0; if (!reduced.matches) hop(); }
  forgive(7000);
});

/* ── it looks at you ── */
let near = false, frame = 0;
const look = () => {
  frame = 0;
  // a moment to land and to say so before it is off again
  if (running && finePointer.matches && performance.now() - hopped > 700) {
    const b = button.getBoundingClientRect();
    if (px > b.left - 22 && px < b.right + 22 && py > b.top - 22 && py < b.bottom + 22) {
      // it can't keep this up for ever
      if (hops++ < 5) { say('Nope.'); hop(); forgive(7000); } else { running = vein = false; mood = 'awake'; say('Okay, I’m tired.'); forgive(5000); }
    }
  }
  draw();
};
const see = (e: PointerEvent) => { px = e.clientX; py = e.clientY; if (near) frame ||= requestAnimationFrame(look); };
if (!reduced.matches) {
  addEventListener('pointermove', see, { passive: true });
  addEventListener('pointerdown', see, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { px = py = NaN; if (near) draw(); });
  // scrolling moves the face under a pointer that stays where it is
  addEventListener('scroll', () => { if (near) frame ||= requestAnimationFrame(look); }, { passive: true });
  setInterval(() => { if (near && !night) { shut = true; draw(); setTimeout(() => { shut = false; draw(); }, 150); } }, 4300);
}
new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) draw(); }).observe(button);
tell(); setInterval(tell, 20000);
