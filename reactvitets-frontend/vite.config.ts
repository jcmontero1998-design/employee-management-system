import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost/githubprojectsystem/employee-management-system/ci4-backend/public',
        changeOrigin: true,
        secure: false,
        cookieDomainRewrite: "localhost",
      },
    },
  }
})
