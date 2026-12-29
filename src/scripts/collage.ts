// Profile ⇄ collage, and a table of photos you can push around. Dragging is optional: every
// picture that leads somewhere is still a normal link.
const section = document.querySelector<HTMLElement>('#about')!;
const tabs = [...section.querySelectorAll<HTMLButtonElement>('[data-view]')];
const views = { facts: section.querySelector<HTMLElement>('.facts')!, photos: section.querySelector<HTMLElement>('.table')! };
const show = (view: 'facts' | 'photos') => {
  tabs.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.view === view)));
  const swap = () => { views.facts.hidden = view !== 'facts'; views.photos.hidden = view !== 'photos'; };
  swap();
  if (view === 'photos') views.photos.querySelectorAll('[data-plate]').forEach((p) => p.classList.add('in'));
};
tabs.forEach((t) => t.addEventListener('click', () => show(t.dataset.view as 'facts' | 'photos')));

let front = 10;
views.photos.querySelectorAll<HTMLElement>('.snap').forEach((card) => {
  let sx = 0, sy = 0, dx = 0, dy = 0, moved = false, held = false;
  card.addEventListener('dragstart', (e) => e.preventDefault());
  card.addEventListener('pointerdown', (e) => {
    if (e.button || getComputedStyle(card).position !== 'absolute') return;
    held = true; moved = false; sx = e.clientX - dx; sy = e.clientY - dy;
    card.style.zIndex = String(++front);
  });
  addEventListener('pointermove', (e) => {
    if (!held) return;
    if (!moved && Math.hypot(e.clientX - sx - dx, e.clientY - sy - dy) < 5) return;
    if (!moved) { moved = true; card.classList.add('held'); }
    const area = views.photos.getBoundingClientRect();
    const box = card.getBoundingClientRect();
    const nx = e.clientX - sx, ny = e.clientY - sy;
    dx += Math.max(area.left - box.left - 40, Math.min(area.right - box.right + 40, nx - dx));
    dy += Math.max(area.top - box.top - 20, Math.min(area.bottom - box.bottom + 20, ny - dy));
    card.style.translate = `${dx}px ${dy}px`;
  });
  const drop = () => { held = false; card.classList.remove('held'); };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  card.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
});

export {};
