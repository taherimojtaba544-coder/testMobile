import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  server: {
    port: 3000,
    host: true
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
      manifest: {
        name: 'سامانه فروش ویزیتوری سینا',
        short_name: 'سینا',
        description: 'وب‌اپلیکیشن PWA فروش و ثبت سفارش ویزیتورها',
        theme_color: '#2563eb',
        background_color: '#f8fafc',
        display: 'fullscreen',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: 'sinalogo.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'sinalogo.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'sinalogo.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ],
})

