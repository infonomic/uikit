// @ts-check

import node from '@astrojs/node'
import { infonomicLayerOrder } from '@infonomic/uikit/css-layers'
import { defineConfig } from 'astro/config'

// https://astro.build/config
export default defineConfig({
  vite: {
    // The kit ships .astro components and CSS imports, so Vite has to bundle it
    // rather than leave it to Node. Needed once the kit is installed from npm;
    // a workspace link is bundled anyway.
    resolve: { noExternal: ['@infonomic/uikit'] },
    // Second half of the layer contract: the order at the top of every sheet.
    css: { postcss: { plugins: [infonomicLayerOrder()] } },
  },
  adapter: node({
    mode: 'standalone',
  }),
})
