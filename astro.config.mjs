// @ts-check
import { defineConfig, passthroughImageService } from 'astro/config';
import node from '@astrojs/node';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';

import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://altosdesoberanacalafate.com.ar',
  output: 'server',
  // Linda 2026-12-07: sin procesar imágenes con sharp (GHSA-26w7-cxv4-gfx2, RCE por AVIF en libheif).
  // El sitio no usa <Image> de astro:assets, así que no cambia nada visible.
  image: { service: passthroughImageService() },
  adapter: node({
    mode: 'standalone',
  }),
  server: {
    port: 3003,
    host: true
  },
  integrations: [
    react(),
    tailwind({
      applyBaseStyles: false,
    }),
    sitemap(),
  ],
});
