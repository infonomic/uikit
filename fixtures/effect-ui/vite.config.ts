import { infonomicLayerOrder } from '@infonomic/uikit/css-layers'
import { defineConfig } from 'vite'

export default defineConfig({
  css: { postcss: { plugins: [infonomicLayerOrder()] } },
  server: { port: 5178 },
  preview: { port: 4178 },
})
