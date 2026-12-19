import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const deepseekKey = process.env.DEEPSEEK_API_KEY || env.DEEPSEEK_API_KEY || ''

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: 'https://api.deepseek.com',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
          headers: {
            'Authorization': `Bearer ${deepseekKey}`
          }
        }
      }
    }
  }
})
