import { resolve } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => ({
  // plugins: [tailwindcss()],
  css: {
    transformer: 'lightningcss',
  },
  build: {
    cssMinify: 'lightningcss',
    // Two pages: the plain-class demo and the component kit.
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        kit: resolve(import.meta.dirname, 'kit.html'),
      },
    },
  },
  server: {
    port: 5176
  },
  preview: {
    port: 4176
  },
}))
