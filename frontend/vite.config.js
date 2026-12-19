import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'

const modules = fileURLToPath(new URL('./node_modules', import.meta.url))

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { fs: { allow: ['..'] } },
  test: {
    environment: 'jsdom',
    globals: true,
    dir: '../tests',
    setupFiles: ['../tests/setup.js'],
    alias: {
      react: `${modules}/react`,
      '@testing-library': `${modules}/@testing-library`,
      'react-router-dom': `${modules}/react-router-dom`,
    },
  },
})
