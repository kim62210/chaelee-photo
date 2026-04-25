import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'public',
      filename: 'sw.js',
      manifest: false,
      injectRegister: false,
      injectManifest: {
        globIgnores: ['**/ort-*.wasm', '**/*.wasm'],
      },
    }),
    visualizer({ filename: 'dist/bundle-stats.html', gzipSize: true }),
  ],
  optimizeDeps: {
    exclude: ['@imgly/background-removal'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
