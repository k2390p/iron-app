import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/iron-app/',
  plugins: [react()],
  define: {
    __BUILD__: JSON.stringify(
      new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false })
    ),
  },
  server: { host: true },
})
