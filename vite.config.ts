import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: process.env.NODE_ENV === 'production' ? '/calalt/' : '/',
  optimizeDeps: {
    exclude: ['pdfjs-dist'],
    include: ['pdfjs-dist/build/pdf.js']
  },
  worker: {
    format: 'es'
  },
  resolve: {
    alias: {
      // Ensure pdfjs-dist resolves correctly
    }
  }
})

