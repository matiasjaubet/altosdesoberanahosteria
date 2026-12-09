// @ts-check
import { defineConfig, passthroughImageService } from 'astro/config';
import node from '@astrojs/node';
import react from '@astrojs/react';

import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  // Astro 7 usa por defecto reglas de espacios tipo JSX y se come espacios antes de <span>; true = como en Astro 5.
  compressHTML: true,
  site: 'https://altosdesoberanacalafate.com.ar',
  output: 'server',
  // Linda 2026-12-07: sin procesar imágenes con sharp (GHSA-26w7-cxv4-gfx2). Desde 2026-12-09 en Astro 7, que ya lo corrige; se deja igual.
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
    sitemap(),
  ],
});
