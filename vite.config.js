import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  base: "/well-compose/",
  plugins: [vue()],
  server: {
    open: true
  }
})
