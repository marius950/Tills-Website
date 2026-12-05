// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { artikelLastmod, mitLastmod } from './src/scripts/sitemap-lastmod.ts';

const wissenLastmod = artikelLastmod('./src/content/wissen');

export default defineConfig({
  site: 'https://www.osteopathie-hamburg-till.de',
  redirects: {
    '/blog': '/wissen',
  },
  integrations: [
    sitemap({
      // Anzeigen-Landingpages unter /lp/ sind noindex und bleiben aus der Sitemap
      filter: (page) => !page.includes('/lp/'),
      serialize: (eintrag) => mitLastmod(eintrag, wissenLastmod),
    }),
  ],
});
