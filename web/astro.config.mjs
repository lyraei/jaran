// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Routing jest w całości sterowany przez src/i18n/routes.ts (zlokalizowane slugi),
// dlatego nie używamy wbudowanego `i18n` Astro (zakłada identyczne ścieżki we wszystkich językach).
export default defineConfig({
  site: 'https://www.jaran.com.pl',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    sitemap(),
  ],
});
