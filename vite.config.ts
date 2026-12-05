import { readFileSync, writeFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// The app calls relative /api and /healthz: proxied to `wera serve` in dev
// (:8080 unless WERA_API says otherwise) and by nginx in production.
const api = process.env.WERA_API ?? 'http://localhost:8080';
const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };

// Stamps the service worker with the build, so each release installs a
// new worker and the console can offer to reload (public/sw.js).
function stampServiceWorker(): Plugin {
  let outDir = 'dist';
  return {
    name: 'wera-stamp-sw',
    apply: 'build',
    configResolved(c) {
      outDir = c.build.outDir;
    },
    closeBundle() {
      const file = `${outDir}/sw.js`;
      const build = `${pkg.version}-${(process.env.APP_COMMIT ?? 'dev').slice(0, 7)}-${Date.now().toString(36)}`;
      writeFileSync(file, readFileSync(file, 'utf8').replace('__BUILD__', build));
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), stampServiceWorker()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __APP_COMMIT__: JSON.stringify((process.env.APP_COMMIT ?? 'dev').slice(0, 7)),
  },
  server: {
    // 5173 is the dashboard's dev server.
    port: 5175,
    proxy: {
      '/api': api,
      '/healthz': api,
    },
  },
});
