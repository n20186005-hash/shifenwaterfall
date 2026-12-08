import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import nearbyPlaces from './src/data/nearby-places.json' with { type: 'json' };

// 正式網域只在此處設定。已確定為 shifenwaterfall.com，並啟用 sitemap 整合。
const site = 'https://shifenwaterfall.com';
const customGuideIndexPages = [
  `${site}/guides/`,
  `${site}/visit/`,
  `${site}/transport/`,
  `${site}/nearby/`,
  `${site}/food/`,
  `${site}/itineraries/`,
  ...nearbyPlaces.map(({ slug }) => `${site}/nearby/${slug}/`),
];

export default defineConfig({
  site,
  output: 'server',
  adapter: cloudflare({configPath: './wrangler.jsonc'}),
  integrations: site
    ? [
        sitemap({
          customPages: customGuideIndexPages,
          filter: url => !new URL(url).pathname.startsWith('/404'),
        }),
      ]
    : [],
  vite: {
    plugins: [tailwindcss()],
  },
});
