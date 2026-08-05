import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
  site: 'https://thesoappackaging.com',
  trailingSlash: 'always',
  output: 'static',
  adapter: vercel(),
  security: {
    // Origin validation happens in the /api/quote/ endpoint itself using
    // x-forwarded-host — Astro's built-in check compares against the internal
    // deployment host behind Vercel's proxy and rejects legitimate submissions.
    checkOrigin: false,
  },
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  compressHTML: true,
});
