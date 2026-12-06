import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import preact from '@preact/preset-vite';
import pkg from './package.json' with { type: 'json' };

/**
 * Writes the list of built files into the service worker so the whole app is
 * cached for offline use. No third-party service-worker library needed.
 */
function precacheManifest(): Plugin {
  let outDir = 'dist';
  return {
    name: 'lll-precache-manifest',
    apply: 'build',
    configResolved(c) { outDir = resolve(c.root, c.build.outDir); },
    // public/ files (sw.js, icons, manifest) are copied outside the bundle, so patch after writing.
    closeBundle() {
      const swPath = join(outDir, 'sw.js');
      const files = (readdirSync(outDir, { recursive: true }) as string[])
        .map((f) => f.split(sep).join('/'))
        .filter((f) => f !== 'sw.js' && !f.endsWith('.map') && statSync(join(outDir, f)).isFile());
      const source = readFileSync(swPath, 'utf8')
        .replace('self.__PRECACHE__', JSON.stringify(['./', ...files.sort()]))
        .replace('__VERSION__', Date.now().toString(36));
      if (source.includes('__PRECACHE__')) throw new Error('sw.js precache placeholder was not replaced');
      writeFileSync(swPath, source);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [preact(), precacheManifest()],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  build: { target: 'es2020', sourcemap: false },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
} as never);
