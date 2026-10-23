import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// 正式網域只在此處設定。已確定為 shifenwaterfall.com，並啟用 sitemap 整合。
const site = 'https://shifenwaterfall.com';

export default defineConfig({
  site,
  output: 'server',
  adapter: cloudflare({configPath: './wrangler.jsonc'}),
  integrations: site ? [sitemap({filter: url => !new URL(url).pathname.startsWith('/404')})] : [],
  vite: {
    plugins: [tailwindcss()],
  },
});
