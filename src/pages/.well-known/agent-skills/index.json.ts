import type { APIRoute } from 'astro';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const prerender = true;

export const GET: APIRoute = async ({ site }) => {
  const path = '/.well-known/agent-skills/portfolio-research/SKILL.md';
  const skill = await readFile(join(process.cwd(), 'public', path));

  return Response.json({
    $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
    skills: [{
      name: 'portfolio-research',
      type: 'skill-md',
      description: 'Find and cite public projects, writing, research, résumé, and freelance services from Kartik Jain’s portfolio.',
      url: new URL(path, site).href,
      digest: `sha256:${createHash('sha256').update(skill).digest('hex')}`,
    }],
  });
};
