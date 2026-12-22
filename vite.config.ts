import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base: the same build works at the site root and inside PR preview folders.
export default defineConfig({
  base: './',
  plugins: [react()],
})
