import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/**
 * Vite Configuration.
 *
 * Builds the phone-first web app into build/web while development proxies API
 * and health requests to the local Express server on port 22606.
 *
 * @since 1.0.0
 */
export default defineConfig({
  appType: 'spa',
  base: '/',
  build: {
    emptyOutDir: true,
    outDir: 'build/web',
  },
  envDir: false,
  plugins: [react()],
  publicDir: 'src/web/public',
  resolve: {
    alias: {
      '@': new URL('./src', import.meta.url).pathname,
    },
  },
  server: {
    port: 5177,
    proxy: {
      '/api': {
        changeOrigin: false,
        target: 'http://127.0.0.1:22606',
      },
      '/health': {
        changeOrigin: false,
        target: 'http://127.0.0.1:22606',
      },
    },
  },
});
