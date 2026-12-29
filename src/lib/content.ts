// Every list on the site comes from these helpers, so adding or deleting a Markdown file is enough.
import { getCollection, type CollectionEntry } from 'astro:content';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { imageSize } from './image-size.mjs';
export { sizesFor, srcsetFor } from './pictures';

export type Post = CollectionEntry<'blog'>;
export type Project = CollectionEntry<'projects'>;
export type Service = CollectionEntry<'services'>;

export const getPosts = async (): Promise<Post[]> =>
  (await getCollection('blog', ({ data }) => !data.draft)).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

export const getProjects = async (): Promise<Project[]> =>
  (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);

export const getServices = async (): Promise<Service[]> =>
  (await getCollection('services')).sort((a, b) => a.data.order - b.data.order);

export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export const readingMinutes = (body = '') => Math.max(1, Math.round(body.trim().split(/\s+/).length / 200));

const onDisk = (path: string) => existsSync(join(process.cwd(), 'public', path));

/** The 1-bit plate scripts/dither.mjs made for an image, if there is one. */
export const plateFor = (src?: string): string | null => {
  if (!src) return null;
  const path = `/_d/${src.replace(/^\//, '').replace(/[/.]/g, '-')}.png`;
  return onDisk(path) ? path : null;
};

/** A cover from public/art/: a small object in dots, drawn by art/render.mjs. Its file is a mask, not a picture. */
export const isArt = (cover?: string) => !!cover?.startsWith('/art/') && onDisk(cover);

/** The picture that goes along when the page is shared: the card art/cards.mjs made for it. */
export const cardFor = (entry: Post | Project): string => {
  const set = 'socialImage' in entry.data ? entry.data.socialImage : undefined;
  const card = entry.collection === 'projects' ? `/projects/${entry.id}.png` : `/og/blog-${entry.id}.png`;
  const cover = isArt(entry.data.cover) ? undefined : entry.data.cover;
  return set ?? (onDisk(card) ? card : cover ?? '/og/kartik-jain.jpg');
};

const svgSize = (src: string) => {
  if (!src.endsWith('.svg') || !onDisk(src)) return null;
  const box = readFileSync(join(process.cwd(), 'public', src), 'utf8').match(/viewBox="[\d.]+ [\d.]+ ([\d.]+) ([\d.]+)"/);
  return box && { width: Number(box[1]), height: Number(box[2]) };
};
export const sizeOf = (src: string) => imageSize(src) ?? svgSize(src) ?? { width: 1200, height: 750 };

/** "Solo — full-stack" reads better as "Solo, full-stack" in a list of facts. */
export const plain = (text: string) => text.replace(/\s+—\s+/g, ', ');
