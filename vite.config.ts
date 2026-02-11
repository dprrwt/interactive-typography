import { defineConfig } from 'vite';

export default defineConfig({
  base: '/interactive-typography/',
  build: {
    outDir: 'dist',
    target: 'esnext',
  },
});
