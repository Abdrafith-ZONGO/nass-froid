import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// Application 100% locale : aucun appel réseau requis au runtime.
// Le plugin PWA sert uniquement à permettre l'installation sur l'écran
// d'accueil (mobile/PC) et le fonctionnement hors-ligne.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Devis & Factures',
        short_name: 'Devis&Fact',
        description: "Gestion de devis et factures pour l'artisan du froid et de la climatisation",
        theme_color: '#0A3D6B',
        background_color: '#F4F8FB',
        display: 'standalone',
        orientation: 'portrait-primary',
        start_url: './',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico}']
      }
    })
  ],
})
