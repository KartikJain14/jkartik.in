// The browser tab, alive: the pixel face blinks and looks around, wears shades on /research/, is not amused on the 404
// page and falls asleep when you leave the tab, with a word about it in the title.
//
// Search engines never see any of this: the page is served with the normal title and favicon.ico, and the title only
// changes after a visitor has done something on the page and then gone to another tab. It is put back on return.
import { MOODS, type Mood } from '../data/face.mjs';
import { SUB } from './sprites';
import { reduced } from './ui';

const INK = '#14161c', PAPER = '#e4e1d8';
const made = new Map<string, string>();
const paint = (key: string, n: number, dot: (x: number, y: number) => string | null) => {
  if (!made.has(key)) {
    const c = document.createElement('canvas'); c.width = c.height = n;
    const g = c.getContext('2d')!;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const colour = dot(x, y); if (colour) { g.fillStyle = colour; g.fillRect(x, y, 1, 1); } }
    made.set(key, c.toDataURL('image/png'));
  }
  return made.get(key)!;
};
/** The face as a picture. Without a ground colour it is transparent. */
export const face = (mood: Mood, ink = INK, ground: string | null = PAPER, large = devicePixelRatio > 1) => {
  const rows = MOODS[mood][large ? 1 : 0];
  return paint(`${mood} ${ink} ${ground} ${large}`, rows.length, (x, y) => (rows[y][x] === '#' ? ink : ground));
};
const submarine = () => {
  const s = SUB[0], k = devicePixelRatio > 1 ? 1 : 2, n = 32 / k;
  // the small size takes every second dot of the drawing
  return paint(`sub ${n}`, n, (x, y) => { const v = s.at[(y * k - 8) * s.w + x * k - 1]; return y * k >= 8 && y * k < 8 + s.h && x * k >= 1 && x * k <= s.w && v === 1 ? PAPER : INK; });
};

const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
const title = document.title, lost = !!document.querySelector('[data-face]');
const usual: Mood = lost ? 'annoyed' : location.pathname.startsWith('/research/') ? 'shades' : 'awake';
const show = (url: string) => { if (icon && icon.href !== url) { icon.type = 'image/png'; icon.href = url; } };
let timer = 0, diving = false, met = false;
const later = (ms: number, then: () => void) => { clearTimeout(timer); timer = window.setTimeout(then, ms); };

/** Blinks, and now and then looks to one side. */
const live = () => later(2600 + Math.random() * 5200, () => {
  if (document.hidden || diving) return;
  const side = usual === 'awake' && Math.random() < 0.3;
  show(face(side ? (Math.random() < 0.5 ? 'left' : 'right') : usual === 'awake' ? 'blink' : 'awake'));
  later(side ? 900 : usual === 'awake' ? 150 : 1200, () => { show(face(usual)); live(); });
});

/** What the tab says while nobody is looking. */
const away = () => {
  if (lost) return '-_-+ · 404';
  const story = document.querySelector<HTMLElement>('article .prose');
  if (story) {
    const b = story.getBoundingClientRect(), read = Math.round(((innerHeight - b.top) / b.height) * 100);
    if (read > 4 && read < 96) return `${read}% read · ${title}`;
  }
  const form = document.querySelector<HTMLFormElement>('[data-brief]');
  if (form && ['name', 'business', 'message'].some((n) => String(new FormData(form).get(n) ?? '').trim())) return `Your draft is kept · ${title}`;
  return `(-_-) zzz · ${title}`;
};
['pointerdown', 'pointermove', 'keydown', 'scroll'].forEach((n) => addEventListener(n, () => { met = true; }, { once: true, passive: true }));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    // a moment later: following a link also hides the page, and that should leave its title alone
    if (met) later(1200, () => { show(face('asleep')); document.title = away(); });
  } else {
    document.title = title;
    if (diving) return;
    show(face('awake'));
    later(350, () => { show(face('blink')); later(150, () => { show(face(usual)); if (!reduced.matches) live(); }); });
  }
});
// the dive on /hire/ takes the tab with it
addEventListener('tab', (e) => { diving = (e as CustomEvent<string>).detail === 'sub'; if (diving) show(submarine()); else { show(face(usual)); if (!reduced.matches) live(); } });

if (usual !== 'awake') show(face(usual));
if (!reduced.matches) live();
