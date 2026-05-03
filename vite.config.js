import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // We download large LLM weights on demand into our own CacheStorage
      // bucket; the SW must NOT prefetch them at install (would freeze the app).
      workbox: {
        globPatterns: ['**/*.{js,css,html,json,svg}'],
        // Skip giant model files — modelStore handles their fetch + cache.
        globIgnores: ['**/models/*.gguf', '**/*.bin', '**/*.safetensors', '**/*.onnx'],
        maximumFileSizeToCacheInBytes: 50 * 1024 * 1024,  // 50 MB hard cap
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/cdn\.jsdelivr\.net\//,
            handler: 'CacheFirst',
            options: { cacheName: 'cdn-fonts', expiration: { maxAgeSeconds: 60 * 60 * 24 * 30 } },
          },
          {
            urlPattern: /^https:\/\/huggingface\.co\/.*\.(gguf|bin|safetensors|onnx)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'hf-models',
              cacheableResponse: { statuses: [0, 200] },
              rangeRequests: true,
              expiration: { maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
        ],
      },
      manifest: {
        name: 'IELTS Prep — On-device AI',
        short_name: 'IELTS Prep',
        description: 'Reading · Listening · Writing · Speaking — entirely on-device.',
        theme_color: '#7C3AED',
        background_color: '#FAFAFA',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      devOptions: {
        enabled: true,   // SW active in dev for testing
        type: 'module',
      },
    }),
  ],
  server: {
    port: 5173,
    strictPort: true,
    host: '0.0.0.0',          // LAN expose so phone Chrome can reach via PC IP
  },
  preview: {
    port: 5173,
    strictPort: true,
  },
});
