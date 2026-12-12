import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { assetManifest } from './build/assetManifest';
import { htmlI18n } from './build/htmlI18n';

export default defineConfig({
  plugins: [react(), assetManifest(), htmlI18n()],
  build: {
    target: 'es2020',
    // Hashed JS/CSS/fonts go to /assets/app/ (cached for a year, see public/_headers).
    // Your own media in /public/assets/ keeps stable URLs with a shorter cache.
    assetsDir: 'assets/app',
    cssCodeSplit: true,
    sourcemap: false,
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      // Two pages: the home page and Our Team (each also served in Arabic under /ar/)
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        team: fileURLToPath(new URL('./team/index.html', import.meta.url)),
      },
      output: {
        manualChunks(id) {
          // Keep Vite's tiny runtime helpers out of the lazy 3D chunks, otherwise the
          // entry would import (and preload) three.js just to reach them.
          if (id.includes('preload-helper') || id.includes('commonjsHelpers')) return 'runtime';
          if (id.includes('node_modules/three/')) return 'three';
          if (id.includes('@react-three')) return 'r3f';
          if (id.includes('node_modules/gsap') || id.includes('node_modules/lenis')) return 'motion';
          if (id.includes('framer-motion')) return 'framer';
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react';
          if (id.includes('i18next')) return 'i18n';
          return undefined;
        },
      },
    },
  },
  server: { port: 5173, host: true },
  preview: { port: 4173, host: true },
});
