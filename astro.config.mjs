// @ts-check
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import { buildAgentContent } from './scripts/build-agent-content.mjs';
import { preloadModules } from './scripts/preload-modules.mjs';
import { writeCsp } from './scripts/csp.mjs';

export default defineConfig({
  site: 'https://jkartik.in',
  // directory URLs with a trailing slash, exactly like the previous site. The styles travel inside each page: a first
  // visit then paints one round trip earlier, for about 12 KB more per page.
  build: { format: 'directory', inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  integrations: [{
    name: 'agent-content',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        logger.info(`${preloadModules(fileURLToPath(dir))} pages name all their scripts in the head`);
        logger.info(`${await buildAgentContent(fileURLToPath(dir).replace(/\/$/, ''))} pages as Markdown and search text`);
        logger.info(`security policy written, ${writeCsp(fileURLToPath(dir))} inline scripts allowed by their hash`); // last: it reads the finished pages
      },
    },
  }],
  markdown: {
    shikiConfig: {
      // colours are the --astro-code-* variables in src/styles/prose.css, so code follows the theme
      theme: 'css-variables',
      // ```ts title="server.ts" puts the file name on the block
      transformers: [{
        name: 'file-name',
        pre(node) {
          const file = this.options.meta?.__raw?.match(/\b(?:title|file)="([^"]+)"/)?.[1];
          if (file) node.properties['data-file'] = file;
        },
      }],
    },
  },
});
