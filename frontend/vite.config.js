import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    // API isteklerini backend servislerine proxy'le
    proxy: {
      '/api/auth':     { target: 'http://localhost:8081', changeOrigin: true },
      '/api/users':    { target: 'http://localhost:8081', changeOrigin: true },
      '/api/admin':    { target: 'http://localhost:8082', changeOrigin: true },
      '/api/events':   { target: 'http://localhost:8082', changeOrigin: true },
      '/api/bookings': { target: 'http://localhost:8082', changeOrigin: true },
      '/api/payments': { target: 'http://localhost:8083', changeOrigin: true },
    }
  }
})
