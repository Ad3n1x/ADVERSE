import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import vue from '@vitejs/plugin-vue';
import cesium from 'vite-plugin-cesium';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    cesium(),
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'pwa-icon-192.svg', 'pwa-icon-512.svg'],
      manifest: {
        id: '/',
        name: 'ADVERSE — Evidence-Led Digital Risk Intelligence',
        short_name: 'ADVERSE',
        description: 'Assess passive public-domain signals, review source-linked threat leads, and monitor verified domains with coverage and uncertainty visible.',
        theme_color: '#07100f',
        background_color: '#07100f',
        display: 'standalone',
        display_override: ['standalone', 'minimal-ui'],
        orientation: 'any',
        start_url: '/',
        scope: '/',
        launch_handler: { client_mode: ['navigate-existing', 'auto'] },
        share_target: {
          action: '/?share_target=1',
          method: 'GET',
          enctype: 'application/x-www-form-urlencoded',
          params: { title: 'title', text: 'text', url: 'url' }
        },
        icons: [
          { src: '/pwa-icon-192.svg', sizes: '192x192', type: 'image/svg+xml', purpose: 'any' },
          { src: '/pwa-icon-512.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'any' },
          { src: '/pwa-icon-512.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'maskable' }
        ],
        shortcuts: [
          { name: 'Open Intelligence Desk', short_name: 'IntelliDesk', url: '/?tab=Intelligence%20Desk' }
        ]
      },
      workbox: {
        // The current production bundle is larger than Workbox's 2 MiB default.
        // Keep the app shell precached until the heavy visualisation modules are split.
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,ico,svg,woff2,webmanifest}'],
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/download\/?$/],
        globIgnores: ['cesium/**', 'Workers/**', 'Assets/**', 'ThirdParty/**', 'Widgets/**'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true
      }
    })
  ],
  resolve: { dedupe: ['three'] },
  server: {
    host: '0.0.0.0',
    allowedHosts: ['.e2b.app', 'localhost', '127.0.0.1'],
    proxy: { '/api': 'http://localhost:4000' }
  }
});
