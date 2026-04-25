import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    proxy: {
      '/login':    { target: 'http://localhost', changeOrigin: true },
      '/register': { target: 'http://localhost', changeOrigin: true },
      '/users':    { target: 'http://localhost', changeOrigin: true },
      '/events':   { target: 'http://localhost', changeOrigin: true },
    },
  },
})
