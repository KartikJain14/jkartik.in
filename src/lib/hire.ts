// Turns the showcase data into what the /hire/ page needs. Adding a site to src/data/showcase.ts
// (plus two screenshots in public/hire/shots/) is enough: counts, filters and the gallery follow.
import { filterGroups, roleLabel, testimonials, type Testimonial } from '../data/hire';
import { quoteDrafts } from '../data/quote-drafts';
import { showcase, type ShowcaseItem } from '../data/showcase';

export interface Work extends ShowcaseItem { domain: string; group: string; roleText: string }

const ordered = [...showcase].sort((a, b) => a.order - b.order).map((it): Work => ({
  ...it,
  domain: new URL(it.url).hostname.replace(/^www\./, ''),
  group: filterGroups.find((g) => g.cats.includes(it.category))?.key ?? 'other',
  roleText: it.roleNote ?? roleLabel[it.role] ?? it.role,
}));

/** Featured first, then the rest, both by `order`. */
export const works = [...ordered.filter((i) => i.featured), ...ordered.filter((i) => !i.featured)];
export const featured = works.filter((i) => i.featured);
export const bySlug = (slug?: string) => works.find((w) => w.slug === slug);
export const groups = filterGroups
  .map((g) => ({ key: g.key, label: g.label, count: works.filter((w) => w.group === g.key).length }))
  .filter((g) => g.count > 0);

/** Drafts are for Kartik's eyes: local dev, or a build made with SHOW_DRAFTS=1 (npm run preview:drafts). Never the normal build. */
const showDrafts = import.meta.env.DEV || process.env.SHOW_DRAFTS === '1';
export interface Quote extends Testimonial { draft: boolean }
/** One review per client, in the order of the work above. An approved draft replaces that client's older quote. */
export const quotes: Quote[] = works.flatMap((w): Quote[] => {
  const draft = quoteDrafts.find((d) => d.site === w.slug && (d.approved || showDrafts));
  if (draft) return [{ ...draft, draft: !draft.approved }];
  return testimonials.filter((t) => t.site === w.slug).map((t) => ({ ...t, draft: false }));
});
