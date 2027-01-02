import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One Markdown file per entry. Files starting with "_" are never published.
// The fields match the previous site, so its files work here unchanged.
const files = (base: string) => glob({ pattern: ['**/*.md', '!**/_*.md'], base });

/** What the page-change screen says. */
const shortName = z.string().refine((s) => s.trim().split(/\s+/).length <= 2, 'One or two words.');

const blog = defineCollection({
  loader: files('./src/content/blog'),
  schema: z.object({
    title: z.string(),
    short: shortName.optional(),
    description: z.string(),
    seoDescription: z.string().max(155).optional(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    socialImage: z.string().optional(),
    tag: z.string().default('Notes'),
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    draft: z.boolean().default(false),
  }).refine((post) => !post.updated || post.updated >= post.date, {
    message: 'The revision date must not precede publication.',
    path: ['updated'],
  }),
});

const projects = defineCollection({
  loader: files('./src/content/projects'),
  schema: z.object({
    title: z.string(),
    short: shortName.optional(),
    description: z.string(),
    seoDescription: z.string().max(155).optional(),
    tag: z.string().default('Project'),
    cover: z.string().optional(),
    /** A real screenshot or photo, shown on cards instead of the drawn cover. */
    photo: z.string().optional(),
    coverAlt: z.string().optional(),
    live: z.url().optional(),
    /** A named action for readers who arrive looking for the live app. Shows above the cover. */
    liveAction: z.string().optional(),
    source: z.url().optional(),
    stack: z.array(z.string()).default([]),
    year: z.union([z.string(), z.number()]).optional(),
    role: z.string().optional(),
    status: z.string().optional(),
    featured: z.boolean().default(false),
    order: z.number().default(999),
  }),
});

// What I can be hired for, one page each, at /hire/<file name>/. The layout is src/pages/hire/[service].astro.
const services = defineCollection({
  loader: files('./src/content/services'),
  schema: z.object({
    /** What the search result says, before " — Kartik Jain". */
    title: z.string().max(46),
    /** The big line on the page. */
    heading: z.string(),
    description: z.string().max(155),
    lead: z.string(),
    /** Name and one-line note for the menu, the page-change screen, the other service pages and the search box. */
    short: shortName,
    note: z.string(),
    /** schema.org serviceType. Left out on a page that explains something and offers nothing by itself. */
    type: z.string().optional(),
    /** Which box is already ticked in the project form: one of briefNeeds in src/data/hire.ts. */
    need: z.string(),
    order: z.number().default(999),
    workTitle: z.string().optional(),
    /** Sites from src/data/showcase.ts, with what this page wants to say about each. */
    work: z.array(z.object({ site: z.string(), text: z.string() })).default([]),
    /** Projects this page covers (file names in src/content/projects/): their pages end by pointing here. */
    projects: z.array(z.string()).default([]),
    /** Show the published findings from src/data/disclosures.ts. */
    findings: z.boolean().default(false),
    /** `more` is one link after the answer. */
    faq: z.array(z.object({ q: z.string(), a: z.string(), more: z.object({ text: z.string(), href: z.string() }).optional() })).default([]),
  }),
});

export const collections = { blog, projects, services };
