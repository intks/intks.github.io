import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  appType: 'spa',
  build: {
    cssTarget: ['chrome111', 'safari16.4', 'firefox115'],
  },
})
