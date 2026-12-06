// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.musique-en-ligne.ch',
  integrations: [sitemap()],
  // Anciennes adresses de pages déplacées
  redirects: {
    '/9h/jeux/cycle-d-orientation-de-la-glane': '/9h/pratique-instrumentale/cycle-d-orientation-de-la-glane/',
  },
});
