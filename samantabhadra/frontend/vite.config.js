import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const server = {
  port: 3000,
  strictPort: true,
  allowedHosts: ['.preview.chatgpt.site'],
  proxy: { '/api': { target: 'http://127.0.0.1:9000', changeOrigin: true } },
}

export default defineConfig({ plugins: [react()], server, preview: server })
