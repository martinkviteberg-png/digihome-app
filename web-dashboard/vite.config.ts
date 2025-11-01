import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/web-dashboard/',
  server: {
    port: 5173,
    host: '0.0.0.0',
    strictPort: true,
  },
})
