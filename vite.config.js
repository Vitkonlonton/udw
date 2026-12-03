import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/udw/',
  devtools: {
    apply: 'serve',
  },
  plugins: [react()],
})