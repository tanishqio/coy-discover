import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Send API calls to the Express server so the client and API share one origin.
const api = 'http://localhost:3001'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/feed': api,
      '/swipe': api,
      '/matches': api,
    },
  },
})
