// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.musique-en-ligne.ch',
  integrations: [sitemap()],
  // Anciens iPad de classe (iOS 12, sans mise à jour possible) : le JavaScript
  // est réécrit dans une syntaxe qu'ils comprennent (pas de ?., ??, ||=, etc.),
  // sinon le script plante entièrement et aucun exercice ni jeu ne s'affiche.
  // Astro impose « esnext » au code envoyé au navigateur : ce petit plugin
  // remplace cette cible pour l'environnement « client ».
  vite: {
    plugins: [
      {
        name: 'cible-anciens-ipad',
        enforce: 'post',
        configEnvironment(name, config) {
          if (name === 'client') {
            config.build = { ...config.build, target: 'safari11' };
          }
        },
      },
    ],
  },
  // Anciennes adresses de pages déplacées
  redirects: {
    '/9h/jeux/cycle-d-orientation-de-la-glane': '/9h/pratique-instrumentale/cycle-d-orientation-de-la-glane/',
    '/11h/decouverte-du-langage-musical/lecture-de-notes': '/11h/lecture-de-notes/',
    '/11h/jeux/jeu-musical-no-time-for-caution': '/11h/pratique-instrumentale/jeu-musical-no-time-for-caution/',
  },
});
