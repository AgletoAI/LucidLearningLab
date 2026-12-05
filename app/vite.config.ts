import { defineConfig, type Plugin } from 'vite';
import preact from '@preact/preset-vite';

/**
 * Writes the list of built files into the service worker so the whole app is
 * cached for offline use. No third-party service-worker library needed.
 */
function precacheManifest(): Plugin {
  return {
    name: 'lll-precache-manifest',
    apply: 'build',
    generateBundle(_options, bundle) {
      const sw = bundle['sw.js'];
      const files = Object.keys(bundle).filter((f) => f !== 'sw.js' && !f.endsWith('.map'));
      const version = Date.now().toString(36);
      if (sw && sw.type === 'asset') {
        sw.source = String(sw.source)
          .replace('self.__PRECACHE__', JSON.stringify(['./', ...files]))
          .replace('__VERSION__', version);
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [preact(), precacheManifest()],
  build: { target: 'es2020', sourcemap: false },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
} as never);
