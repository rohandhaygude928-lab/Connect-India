import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  envPrefix: 'VITE_',
  plugins: [react(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    strictPort: true,
    proxy: {
      '/api': {
        target: `http://127.0.0.1:${process.env.ADMIN_AUTH_PORT || 5174}`,
        changeOrigin: false,
      },
    },
  },
  preview: {
    host: '0.0.0.0',
    strictPort: true,
    proxy: {
      '/api': {
        target: `http://127.0.0.1:${process.env.ADMIN_AUTH_PORT || 5174}`,
        changeOrigin: false,
      },
    },
  },
})
