import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';

const config = JSON.parse(readFileSync(new URL('./data/config.json', import.meta.url), 'utf8'));

export default defineConfig({
  // Cuando tengas dominio propio, cambialo en data/config.json → sitio.url
  site: process.env.URL_SITIO || config.sitio.url,
  integrations: [sitemap()],
  build: { inlineStylesheets: 'always' },
  compressHTML: true,
});
