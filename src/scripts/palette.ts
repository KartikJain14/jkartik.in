import { copyText, toast } from './ui';

type Row = { group: string; title: string; note: string; href?: string; words: string; run?: () => void };
const dialog = document.querySelector<HTMLDialogElement>('#palette')!;
const input = dialog.querySelector('input')!;
const list = dialog.querySelector<HTMLElement>('.pal-list')!;
const status = dialog.querySelector<HTMLElement>('[data-pal-status]')!;
const actions: Row[] = [
  { group: 'Actions', title: 'Copy email address', note: 'contact@jkartik.in', words: 'contact mail', run: async () => { if (await copyText('contact@jkartik.in')) toast('Copied contact@jkartik.in'); } },
  { group: 'Actions', title: 'Switch theme', note: 'Light or dark', words: 'dark light mode', run: () => document.querySelector<HTMLElement>('[data-theme-toggle]')?.click() },
  { group: 'Actions', title: 'Open the résumé PDF', note: 'One page', words: 'cv resume download', href: '/Kartik_Resume.pdf' },
];
let rows: Row[] | null = null;
let shown: Row[] = [];
let active = 0;
const plain = (s: string) => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();

const load = async () => {
  if (rows) return;
  try {
    const data: [string, string, string, string, string][] = await (await fetch('/search.json')).json();
    rows = [...data.map(([group, title, note, href, words]) => ({ group, title, note, href, words })), ...actions];
  } catch {
    list.innerHTML = '<div class="pal-empty"><b>Search didn’t load</b><p>Check your connection and try again.</p></div>';
  }
};

const mark = () => {
  list.querySelectorAll<HTMLElement>('.pal-item').forEach((el, i) => {
    el.setAttribute('aria-selected', String(i === active));
    if (i === active) { input.setAttribute('aria-activedescendant', el.id); el.scrollIntoView({ block: 'nearest' }); }
  });
};

const render = () => {
  if (!rows) return;
  const terms = plain(input.value).split(/\s+/).filter(Boolean);
  const score = (r: Row) => {
    let total = 0;
    for (const t of terms) {
      const s = (plain(r.title).startsWith(t) ? 9 : plain(r.title).includes(t) ? 6 : 0) + (plain(r.note).includes(t) ? 3 : 0) + (plain(r.words).includes(t) ? 1 : 0);
      if (!s) return 0;
      total += s;
    }
    return total;
  };
  shown = terms.length
    ? rows.map((r) => [score(r), r] as const).filter(([s]) => s).sort((a, b) => b[0] - a[0]).slice(0, 12).map(([, r]) => r)
    : rows.filter((r) => r.group === 'Pages' || r.group === 'Actions');
  active = 0;
  list.replaceChildren();
  if (!shown.length) {
    list.innerHTML = '<div class="pal-empty"><b>Nothing by that name</b><p class="soft">Try a technology, like <em>Postgres</em>, or a place, like <em>ACM</em>.</p></div>';
    status.textContent = 'No results';
    input.removeAttribute('aria-activedescendant');
    return;
  }
  let group = '';
  shown.forEach((r, i) => {
    if (!terms.length && r.group !== group) {
      const label = document.createElement('p');
      label.className = 'pal-group';
      label.textContent = group = r.group;
      list.append(label);
    }
    const item = document.createElement(r.href ? 'a' : 'div');
    if (r.href) (item as HTMLAnchorElement).href = r.href;
    item.className = 'pal-item';
    item.id = `pal-${i}`;
    item.tabIndex = -1;
    item.setAttribute('role', 'option');
    const title = document.createElement('span');
    const note = document.createElement('span');
    title.textContent = r.title;
    note.textContent = terms.length ? r.group : r.note;
    item.append(title, note);
    item.addEventListener('pointermove', () => { if (active !== i) { active = i; mark(); } });
    item.addEventListener('click', () => { dialog.close(); r.run?.(); });
    list.append(item);
  });
  status.textContent = `${shown.length} results`;
  mark();
};

input.addEventListener('input', render);
input.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    if (shown.length) { active = (active + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length; mark(); }
  }
  // a search field swallows the first Escape to clear itself; here it should always close
  if (e.key === 'Escape') { e.preventDefault(); input.closest('dialog')!.close(); }
  if (e.key === 'Enter') { e.preventDefault(); list.querySelectorAll<HTMLElement>('.pal-item')[active]?.click(); }
});
dialog.addEventListener('click', (e) => { if (e.target === dialog || (e.target as Element).closest('[data-pal-close]')) dialog.close(); });

export async function open() {
  document.querySelector<HTMLElement>('#menu:popover-open')?.hidePopover();
  if (!dialog.open) dialog.showModal();
  input.value = '';
  input.focus();
  await load();
  render();
}
