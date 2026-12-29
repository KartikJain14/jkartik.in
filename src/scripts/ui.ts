// Shared behaviour for every page. Everything here is an enhancement: links, menu, details and
// content work without it.
const root = document.documentElement;
export const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

root.dataset.ready = '';

/* ── counting a press: data-track="name", with data-track-what="which one" where it helps ──
   Umami's own data-umami-event cancels the click on a link and then opens it again, so a download would open instead of
   being saved. This only tells Umami, and does nothing in a build without analytics. Never pass what someone typed. */
export const track = (name: string, what?: string) => {
  try { (window as unknown as { umami?: { track: (name: string, data?: object) => void } }).umami?.track(name, what ? { what } : undefined); } catch {}
};
/* every way of writing to me is also counted under one name, "contact", because a goal or a funnel in Umami looks for one name.
   Each way counts once on a page. */
const ways = new Set<string>();
export const contact = (way: 'form' | 'postcard' | 'email-link' | 'email-copy') => { if (!ways.has(way)) { ways.add(way); track('contact', way); } };
document.addEventListener('click', (event) => {
  const el = (event.target as Element).closest<HTMLElement>('[data-track], a[href], [data-copy]');
  if (!el) return;
  if (el.dataset.track) track(el.dataset.track, el.dataset.trackWhat);
  const link = el instanceof HTMLAnchorElement ? el : null;
  if (link?.protocol === 'mailto:') contact('email-link');
  else if (el.dataset.copy?.includes('@') && !/\s/.test(el.dataset.copy)) contact('email-copy');
  else if (link && !el.dataset.track && /^http/.test(link.protocol) && link.host !== location.host) track('outbound', link.hostname.replace(/^www\./, ''));
}, true);

/** Changes the page as one of the browser's view transitions. One that is cut short, by a second press for example, is normal and not an error. */
export const viewChange = async (apply: () => void) => {
  const moving = document.startViewTransition(apply);
  moving.ready.catch(() => {});
  await moving.finished.catch(() => {});
};

/* ── theme: an iris opens from the button ── */
// the phone browser's own bars follow the chosen theme, not only the system one
const tint = () => document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => { m.content = getComputedStyle(root).getPropertyValue('--paper').trim(); });
tint();
document.addEventListener('click', (event) => {
  const button = (event.target as Element).closest<HTMLElement>('[data-theme-toggle]');
  if (!button) return;
  const apply = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    tint();
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  };
  if (!document.startViewTransition || reduced.matches) return apply();
  const box = button.getBoundingClientRect();
  root.style.setProperty('--tx', `${box.left + box.width / 2}px`);
  root.style.setProperty('--ty', `${box.top + box.height / 2}px`);
  root.classList.add('theme-vt');
  void viewChange(apply).then(() => root.classList.remove('theme-vt'));
});

/* ── toast ── */
const toasts = document.querySelector<HTMLElement>('.toasts');
export function toast(message: string, action?: { label: string; run: () => void }, life = 2600) {
  if (!toasts) return;
  const node = document.createElement('div');
  node.className = 'toast';
  node.textContent = message;
  const close = () => { node.classList.add('bye'); setTimeout(() => node.remove(), 220); };
  if (action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = action.label;
    button.addEventListener('click', () => { action.run(); close(); });
    node.append(button);
  }
  toasts.replaceChildren(node);
  setTimeout(close, action ? 7000 : life);
}

/* ── copy: says "copied" only after the clipboard accepts it ── */
export async function copyText(text: string, said?: string) {
  try {
    await navigator.clipboard.writeText(text);
    if (said) toast(said);
    return true;
  } catch {
    toast('Copying was blocked. Select the text instead.');
    return false;
  }
}
document.addEventListener('click', async (event) => {
  const button = (event.target as Element).closest<HTMLElement>('[data-copy]');
  if (!button || !(await copyText(button.dataset.copy!))) return;
  button.classList.add('done');
  toast(`Copied ${button.dataset.copy}`);
  setTimeout(() => button.classList.remove('done'), 1600);
});

/* ── links that leave the site open in a new tab ── */
document.querySelectorAll<HTMLAnchorElement>('a[href^="http"]').forEach((a) => {
  if (a.host === location.host || a.host === 'jkartik.in') return;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
});

/* ── things that appear as they come into view ── */
const seen = new IntersectionObserver((entries) => {
  for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add('in'); seen.unobserve(entry.target); }
}, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
document.querySelectorAll('[data-plate], [data-seen]').forEach((el) => seen.observe(el));

/* ── things that move for ever only do so while they can be seen ── */
const loops = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('here', e.isIntersecting)));
document.querySelectorAll('[data-loop]').forEach((el) => loops.observe(el));

/* ── touch screens have no pointer to hover with: the picture in the middle of the screen is the one in colour ── */
if (!finePointer.matches) {
  const middle = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('lit', e.isIntersecting)), { rootMargin: '-36% 0px -36% 0px' });
  new Set([...document.querySelectorAll<HTMLElement>('[data-lit]')].map((el) => el.closest('.frames, .s-pic, .bento a') ?? el)).forEach((el) => middle.observe(el));
}

/* ── dock: steps aside while reading down, returns on the way up ── */
const dock = document.querySelector<HTMLElement>('[data-dock]');
if (dock) {
  let last = scrollY;
  let travel = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    travel = Math.sign(y - last) === Math.sign(travel) ? travel + y - last : y - last;
    last = y;
    const end = innerHeight + y > root.scrollHeight - 80;
    if (y < 200 || end || travel < -70) dock.classList.remove('away');
    else if (travel > 120) dock.classList.add('away');
  }, { passive: true });
  dock.querySelectorAll('.menu a').forEach((a) => a.addEventListener('click', () => (document.getElementById('menu') as HTMLElement).hidePopover()));
}

/* ── an image that follows the pointer over links and rows that have one ── */
if (finePointer.matches) {
  const targets = document.querySelectorAll<HTMLElement>('[data-peek]');
  if (targets.length) {
    const box = document.createElement('div');
    box.className = 'peek';
    box.setAttribute('aria-hidden', 'true');
    const img = new Image();
    box.append(img);
    document.body.append(box);
    let x = 0, y = 0, tx = 0, ty = 0, frame = 0, wait = 0;
    const move = () => {
      const k = reduced.matches ? 1 : 0.2;
      x += (tx - x) * k; y += (ty - y) * k;
      box.style.transform = `translate(${x}px, ${y}px)`;
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.4 ? requestAnimationFrame(move) : 0;
    };
    const aim = (e: PointerEvent, el = e.currentTarget as Element) => {
      const w = box.offsetWidth, h = box.offsetHeight;
      // always clear of the thing being pointed at: above it, or below when there is no room
      const r = el.getBoundingClientRect();
      tx = Math.max(16, Math.min(innerWidth - w - 16, e.clientX - w / 3));
      ty = r.top - h - 14 > 12 ? r.top - h - 14 : r.bottom + 14;
      frame ||= requestAnimationFrame(move);
    };
    targets.forEach((el) => {
      el.addEventListener('pointerenter', (e) => {
        // the small copy scripts/dither.mjs made of it; the picture itself if there is none
        const whole = el.dataset.peek!;
        img.onerror = () => { img.onerror = null; img.src = whole; };
        img.src = `/_d/${whole.slice(1).replace(/[/.]/g, '-')}-${devicePixelRatio > 1.25 ? 800 : 480}.webp`;
        box.style.width = `${el.dataset.peekWidth ?? 300}px`;
        clearTimeout(wait);
        wait = window.setTimeout(() => {
          if (!box.classList.contains('on')) { aim(e, el); x = tx; y = ty + 14; }
          box.classList.add('on');
        }, 90);
      });
      el.addEventListener('pointermove', (e) => aim(e, el));
      el.addEventListener('pointerleave', () => { clearTimeout(wait); box.classList.remove('on'); });
    });
    addEventListener('scroll', () => box.classList.remove('on'), { passive: true });
  }

  /* ── magnetic: the target leans toward the pointer, never far ── */
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    if (reduced.matches) return;
    el.addEventListener('pointermove', (e) => {
      const b = el.getBoundingClientRect();
      el.style.translate = `${((e.clientX - b.left) / b.width - 0.5) * 18}px ${((e.clientY - b.top) / b.height - 0.5) * 14}px`;
    });
    el.addEventListener('pointerleave', () => { el.style.transition = 'translate .5s cubic-bezier(.22,1,.36,1)'; el.style.translate = ''; setTimeout(() => (el.style.transition = ''), 500); });
  });
}

/* ── search ── */
if (/Mac|iPhone|iPad/.test(navigator.platform)) document.querySelectorAll('[data-mod]').forEach((k) => (k.textContent = '⌘ K'));
// its script only loads now. If that fails, usually because a new version of the site went online meanwhile, say so
const openSearch = () => import('./palette').then((m) => m.open()).catch(() => toast('Search didn’t load. Reload the page and try again.', undefined, 5000));
document.addEventListener('click', (e) => { if ((e.target as Element).closest('[data-open-search]')) openSearch(); });
document.addEventListener('keydown', (e) => {
  // a browser that fills in a form sends key presses without a key
  const typing = (e.target as Element).closest?.('input, textarea, select, [contenteditable]');
  if ((e.key?.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); openSearch(); }
});

/* on paper: the light theme, and every picture, also those nobody has scrolled to yet */
let before: string | undefined;
addEventListener('beforeprint', () => {
  before = root.dataset.theme;
  root.dataset.theme = 'light';
  document.querySelectorAll<HTMLImageElement>('img[loading=lazy]').forEach((img) => { img.loading = 'eager'; });
});
addEventListener('afterprint', () => { if (before) root.dataset.theme = before; });

/* a little something for anyone who opens the console */
console.log('%c Kartik Jain ', 'background:#14161c;color:#f4f4f0;font:16px serif;padding:4px 10px');
console.log('Poking around the source? Respect.\nFound a bug or a vuln?  → /.well-known/security.txt\nWant to build something? → contact@jkartik.in');

/* ── the session intro gets out of the way at the first sign of intent ── */
if (document.documentElement.classList.contains('first-visit')) {
  const skipIntro = () => document.documentElement.classList.remove('first-visit');
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((type) => addEventListener(type, skipIntro, { once: true, passive: true }));
}
