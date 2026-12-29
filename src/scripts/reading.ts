// Articles and project pages: where you are in the text, copy buttons on code, pictures that open large.
import { copyText, viewChange, reduced, track } from './ui';

const text = document.querySelector<HTMLElement>('[data-prose]');

/* ── an article counts as read when the end of its text was on the screen, half a minute or more after opening it ── */
if (text && location.pathname.startsWith('/blog/')) {
  const end = new IntersectionObserver((seen) => {
    if (!seen.some((s) => s.isIntersecting)) return;
    end.disconnect();
    track('article-read', location.pathname.split('/')[2]);
  });
  setTimeout(() => { if (text.lastElementChild) end.observe(text.lastElementChild); }, 30_000);
}

/* ── the section being read, in the side list and in the line at the top on phones ── */
if (text) {
  const lists = [...document.querySelectorAll<HTMLElement>('[data-toc]')];
  const now = document.querySelector<HTMLElement>('[data-toc-now]');
  const heads = [...text.querySelectorAll<HTMLElement>('h2[id]')];
  const line = document.querySelector<HTMLElement>('[data-read-line]');
  let current: HTMLElement | null | undefined;
  let queued = false;
  const place = () => {
    queued = false;
    const top = Math.min(innerHeight * 0.3, 220);
    let head: HTMLElement | null = null;
    for (const h of heads) if (h.getBoundingClientRect().top <= top) head = h;
    // the last section can be too short to ever reach the top
    if (heads.length && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) head = heads.at(-1)!;
    if (head !== current) {
      current = head;
      for (const list of lists) list.querySelectorAll('a').forEach((a) => (a.hash === `#${head?.id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
      if (now) now.textContent = head?.textContent ?? '';
    }
    if (line) {
      const box = text.getBoundingClientRect();
      line.style.transform = `scaleX(${Math.min(1, Math.max(0, -(box.top - innerHeight * 0.4) / box.height))})`;
    }
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(place); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  place();
  const drawer = document.querySelector<HTMLDetailsElement>('[data-toc-line]');
  drawer?.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) drawer.open = false; });
  document.addEventListener('click', (e) => { if (drawer?.open && !drawer.contains(e.target as Node)) drawer.open = false; });
  drawer?.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.open) { drawer.open = false; drawer.querySelector('summary')!.focus(); } });
}

/* ── copy a block of code (the "$" in front of commands is not part of the text) ── */
document.addEventListener('click', async (e) => {
  const button = (e.target as Element).closest<HTMLButtonElement>('[data-copy-code]');
  if (!button || !(await copyText(button.closest('.code')!.querySelector('pre')!.textContent!.replace(/\n$/, ''), 'Copied the code'))) return;
  button.textContent = 'Copied';
  setTimeout(() => (button.textContent = 'Copy'), 1600);
});

/* ── the picture being read is in colour, also with a mouse ── */
const middle = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('lit', e.isIntersecting)), { rootMargin: '-34% 0px -34% 0px' });
document.querySelectorAll('.prose [data-lit]').forEach((el) => middle.observe(el));

/* ── open a picture large; without this script the link simply opens the file ── */
let box: HTMLDialogElement | undefined;
document.addEventListener('click', (e) => {
  const link = (e.target as Element).closest<HTMLAnchorElement>('a[data-zoom]');
  if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault();
  const img = link.querySelector('img')!;
  if (!box) {
    box = document.createElement('dialog');
    box.className = 'zoomed';
    box.setAttribute('aria-label', 'Picture');
    box.innerHTML = '<div class="zoomed-bar"><p></p><button type="button">Close</button></div><div class="zoomed-view" tabindex="0" role="group" aria-label="Picture, scrolls when enlarged"><img alt=""></div>';
    document.body.append(box);
    const view = box.querySelector<HTMLElement>('.zoomed-view')!;
    box.querySelector('button')!.addEventListener('click', () => box!.close());
    view.addEventListener('click', (ev) => {
      if (!(ev.target instanceof HTMLImageElement)) return box!.close();
      const big = ev.target;
      const at = big.getBoundingClientRect();
      const x = (ev.clientX - at.left) / at.width, y = (ev.clientY - at.top) / at.height;
      if (!view.classList.toggle('full')) return;
      view.scrollTo(big.offsetWidth * x - view.clientWidth / 2, big.offsetHeight * y - view.clientHeight / 2);
    });
    box.addEventListener('close', () => view.classList.remove('full'));
  }
  const big = box.querySelector('img')!;
  // the page shows a smaller copy; opened large, it is the picture itself
  const copied = !!img.srcset && !img.closest('picture');
  big.src = copied ? link.href : img.currentSrc || img.src;
  big.alt = img.alt;
  big.classList.toggle('drawn', !!link.closest('.drawn')); // the viewer is dark
  big.width = copied ? Number(img.getAttribute('width')) : img.naturalWidth || img.width;
  big.height = copied ? Number(img.getAttribute('height')) : img.naturalHeight || img.height;
  box.querySelector('p')!.textContent = link.closest('figure')?.querySelector('figcaption')?.textContent?.trim() ?? '';
  const open = () => { img.style.viewTransitionName = ''; big.style.viewTransitionName = 'pic'; box!.showModal(); };
  if (!document.startViewTransition || reduced.matches) { box.showModal(); return; }
  img.style.viewTransitionName = 'pic';
  void viewChange(open).then(() => { big.style.viewTransitionName = ''; });
});
