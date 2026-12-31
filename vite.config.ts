/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import pkg from './package.json' with { type: 'json' };
import { licenses } from './tools/licenses/licenses.ts';

/**
 * The headers Cloudflare sends with every page (the first block of public/_headers), so that the local
 * preview and the end-to-end tests run under the same security policy as the live site.
 */
function siteHeaders(): Record<string, string> {
  const file = readFileSync(new URL('./public/_headers', import.meta.url), 'utf8');
  const block = file.split(/\n(?=\/)/).find((b) => b.startsWith('/*\n')) ?? '';
  return Object.fromEntries(
    [...block.matchAll(/^ +([\w-]+): (.*)$/gm)].map(([, name, value]) => [
      name!,
      // The preview has no HTTPS to upgrade to.
      value!.replace('; upgrade-insecure-requests', ''),
    ]),
  );
}

export default defineConfig({
  plugins: [react(), tailwindcss(), licenses(import.meta.dirname)],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    target: 'es2022',
    sourcemap: true,
  },
  preview: { headers: siteHeaders() },
  worker: { format: 'es' },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'tools/**/*.test.ts'],
    css: false,
    // The preview and wizard tests draw whole forms; on a busy machine they pass 5 seconds.
    testTimeout: 15_000,
  },
});
