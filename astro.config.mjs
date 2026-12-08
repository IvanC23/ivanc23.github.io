// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://ivanc23.github.io',

  // i18n-ready: English only for now, served without a /en/ prefix.
  i18n: {
    locales: ['en'],
    defaultLocale: 'en',
  },

  // YouTube thumbnails of project videos are downloaded and optimized at build time, then served from this site.
  image: {
    domains: ['i.ytimg.com'],
  },

  // Fonts are downloaded at build time and served from this site (no runtime calls to third parties).
  // To change a font, change `name` here; the CSS variables used in src/styles/tokens.css stay the same.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Space Grotesk',
      cssVariable: '--font-display',
      weights: ['300 700'],
      styles: ['normal'],
      fallbacks: ['sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Inter',
      cssVariable: '--font-body',
      weights: ['100 900'],
      styles: ['normal'], // italic is synthesized by the browser: saves ~80 KB
      fallbacks: ['sans-serif'],
    },
  ],
});
