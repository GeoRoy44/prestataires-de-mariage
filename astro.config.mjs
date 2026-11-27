import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import rehypeFaqAccordion from './src/plugins/rehype-faq-accordion.mjs';

export default defineConfig({
  site: 'https://prestatairesdemariage.fr',
  trailingSlash: 'always',
  integrations: [sitemap()],
  markdown: { rehypePlugins: [rehypeFaqAccordion] },
});
