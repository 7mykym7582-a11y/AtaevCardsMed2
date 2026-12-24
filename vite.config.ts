import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Имя репозитория на GitHub должно быть AtaevCardsMed
  base: '/AtaevCardsMed/',
})
