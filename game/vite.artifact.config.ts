/**
 * Build for publishing as a hosted artifact: three.js is loaded from the pinned jsDelivr copy via an import map,
 * so the published bundle contains only Cricket Mania's own code. Version must match package.json.
 */
import { defineConfig, type Plugin } from 'vite';

const THREE_VERSION = '0.187.0';
const importMap: Plugin = {
  name: 'three-import-map',
  transformIndexHtml: (html) => html.replace('<head>', `<head>\n<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@${THREE_VERSION}/build/three.module.js","three/examples/jsm/":"https://cdn.jsdelivr.net/npm/three@${THREE_VERSION}/examples/jsm/"}}</script>`),
};

export default defineConfig({
  base: './',
  plugins: [importMap],
  build: { outDir: 'dist-artifact', sourcemap: false, rollupOptions: { external: ['three', /^three\/examples\/jsm\//], input: { main: 'index.html', vqp: 'vqp.html', perf: 'perf.html' } } },
});
