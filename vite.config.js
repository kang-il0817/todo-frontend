import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://todo-backend-app-0d4662edf756.herokuapp.com',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
