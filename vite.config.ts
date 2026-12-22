/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/health': { target: 'http://127.0.0.1:8086', changeOrigin: true },
      '/api/v1/bots': { target: 'http://127.0.0.1:8097', changeOrigin: true },
      '/api/v1/exchanges': { target: 'http://127.0.0.1:8097', changeOrigin: true },
      '/api/v1/auth': { target: 'http://127.0.0.1:8086', changeOrigin: true },
      '/api/v1/onramp': { target: 'http://127.0.0.1:8086', changeOrigin: true },
      '/api/v1/pay': { target: 'http://127.0.0.1:8086', changeOrigin: true },
      '/api/pay': { target: 'http://127.0.0.1:8086', changeOrigin: true },
      '/api/v1/webhooks': { target: 'http://127.0.0.1:8086', changeOrigin: true },
      '/rpc': {
        target: 'http://127.0.0.1:8545',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/rpc/, ''),
      },
      '/wasm': {
        target: 'http://127.0.0.1:8545',
        changeOrigin: true,
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.ts', 'src/**/*.test.tsx', 'src/test/**'],
      reporter: ['text', 'html', 'json-summary'],
    },
  },
})
