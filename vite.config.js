import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({ plugins: [react(), VitePWA({
  registerType: 'prompt',
  includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
  manifest: {
    id: '/',
    name: 'Temu — Daftar Tamu Pernikahan',
    short_name: 'Temu',
    description: 'Kelola tamu undangan dan pantau pengiriman undangan pernikahan.',
    lang: 'id',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#f5f6f3',
    theme_color: '#285842',
    icons: [
      {src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any'},
      {src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any'},
      {src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable'}
    ]
  },
  workbox: {
    globPatterns: ['**/*.{js,css,html,png,svg,woff2}'],
    cleanupOutdatedCaches: true,
    navigateFallback: '/index.html',
    navigateFallbackDenylist: [/^\/auth\//, /^\/rest\//, /^\/api\//],
    // Only the app shell is cached. Supabase requests stay network-only.
    runtimeCaching: []
  }
})] });
