import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  build: { target: ['es2019', 'safari13'] },
  plugins: [react()],
})
