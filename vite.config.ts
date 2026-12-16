// Vite + PWA: el service worker precachea la app para que abra sin internet.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // En GitHub Pages la app vive en /<nombre-del-repo>/ (lo define el workflow).
  base: process.env.BASE_PATH || '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Mantenimiento Avícola',
        short_name: 'Mtto Avícola',
        theme_color: '#1f2d3a',
        background_color: '#f3f4f2',
        display: 'standalone',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }]
      }
    })
  ]
})
