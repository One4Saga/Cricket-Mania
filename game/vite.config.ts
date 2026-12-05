import { defineConfig } from 'vite';
export default defineConfig({
  base: './',                       // relative asset paths: the build runs from any folder or static host
  build: { target: 'es2022', sourcemap: true, chunkSizeWarningLimit: 1200,
    rollupOptions: { input: { main: 'index.html', vqp: 'vqp.html' } } },
});
