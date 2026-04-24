import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const webRoot = resolve(__dirname, '..', '..');

describe('PWA static assets', () => {
  it('declares manifest and Pretendard preload links', () => {
    const html = readFileSync(resolve(webRoot, 'index.html'), 'utf8');

    expect(html).toContain('rel="manifest" href="/manifest.webmanifest"');
    expect(html).toContain('rel="preload"');
    expect(html).toContain('as="font"');
    expect(html).toContain('crossorigin');
  });

  it('defines manifest, service worker cache strategies, and security headers', () => {
    const manifest = readFileSync(
      resolve(webRoot, 'public/manifest.webmanifest'),
      'utf8',
    );
    const serviceWorker = readFileSync(
      resolve(webRoot, 'public/sw.js'),
      'utf8',
    );
    const headers = readFileSync(resolve(webRoot, 'public/_headers'), 'utf8');

    expect(JSON.parse(manifest)).toMatchObject({
      name: '채리 포토에디터',
      display: 'standalone',
      start_url: '/',
    });
    expect(serviceWorker).toContain('NetworkFirst');
    expect(serviceWorker).toContain('CacheFirst:font');
    expect(serviceWorker).toContain('CacheFirst:wasm');
    expect(headers).toContain('Cross-Origin-Opener-Policy: same-origin');
    expect(headers).toContain('Cross-Origin-Embedder-Policy: require-corp');
  });
});
