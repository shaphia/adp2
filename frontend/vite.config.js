// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',           // ← changed: lets your install prompt control it
      includeAssets: ['icons/favicon.svg', 'icons/apple-icon-180.png'],
      manifest: {
        name: 'Smart Canteen',
        short_name: 'Canteen',
        description: 'Pre-order your canteen food ahead of time',
        theme_color: '#0a0506',
        background_color: '#0a0506',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: 'icons/manifest-icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'icons/manifest-icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        runtimeCaching: [
          {
            urlPattern: /^https?:\/\/.*\/api\/menu/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'menu-cache',
              expiration: { maxEntries: 50, maxAgeSeconds: 3600 },
            },
          },
          {
            urlPattern: /^https?:\/\/.*\/api\/orders/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'orders-cache',
              expiration: { maxEntries: 30, maxAgeSeconds: 300 },
            },
          },
        ],
      },
    }),
  ],
  server: {
    proxy: {
      '/api': { target: 'http://localhost:5000', changeOrigin: true },
    },
  },
});