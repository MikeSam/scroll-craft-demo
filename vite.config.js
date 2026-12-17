import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // works from any folder or domain
  build: {
    chunkSizeWarningLimit: 700, // three.js, already split out and loaded after first paint
    modulePreload: { polyfill: false }, // every target browser has modulepreload; older ones just skip the preload
  },
});
