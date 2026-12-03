import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Installable app + offline support. The service worker's caching rules are in src/sw.ts.
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      // The manifest is public/site.webmanifest, linked from index.html.
      manifest: false,
      // Registered by hand in src/main.tsx.
      injectRegister: false,
      injectManifest: {
        // The app itself, stored on install so every page opens offline. Photos and the large logo/icon
        // PNGs are left out and cached as they are viewed instead.
        globPatterns: [
          'index.html',
          'assets/**/*.{js,css,woff2}',
          'site.webmanifest',
          'icon.svg',
          'favicon*.png',
          'icon-192.png',
          'icon-maskable-512.png',
          'apple-touch-icon-180.png',
          'betterpagbilao_logo*.svg',
        ],
        globIgnores: ['**/*-old.svg'],
      },
    }),
  ],
})
