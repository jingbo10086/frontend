import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue' // 注意这里：必须是 plugin-vue

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 8889,
    proxy: {
      '/api': {
        target: 'http://localhost:8888',
        changeOrigin: true,
      }
    }
  }
})