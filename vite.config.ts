import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('@supabase')) return 'vendor-supabase'
          if (id.includes('qrcode')) return 'vendor-qrcode'
          if (id.includes('react-router') || id.includes('react-dom') || id.includes('node_modules/react/')) {
            return 'vendor-react'
          }
          return undefined
        },
      },
    },
  },
})
