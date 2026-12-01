import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  define: { __BUILD__: JSON.stringify(process.env.GITHUB_RUN_NUMBER ?? 'dev') },
  plugins: [react(), tailwindcss()],
})
