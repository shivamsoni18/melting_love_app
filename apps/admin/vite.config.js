import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0', // Allow access from network (mobile devices)
    port: 5173, // Default Vite port
  },
  // Environment variables are automatically loaded from .env files
  // Variables prefixed with VITE_ are exposed to the client
})

