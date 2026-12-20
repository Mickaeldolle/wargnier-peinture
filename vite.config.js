// vite.config.js
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    rollupOptions: {
      input: {
        main: './index.html',
        mentions: './mentions-legales.html',
        confidentialite: './politique-confidentialite.html',
        realisation: './realisation.html',
      },
    },
  },
});
