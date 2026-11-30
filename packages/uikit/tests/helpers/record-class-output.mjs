/**
 * Records the class output of the built React components as the baseline for
 * tests/class-output.test.mjs. Run only to capture behaviour that is known to
 * be correct, before a change:
 *
 *   pnpm build && node tests/helpers/record-class-output.mjs
 */
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { renderReact } from './render-dist.mjs'

const rendered = await renderReact()
const strip = (group) =>
  Object.fromEntries(Object.entries(group).map(([k, v]) => [k, { hooks: v.hooks, keys: v.keys }]))
const baseline = {
  react: {
    Button: strip(rendered.Button),
    IconButton: strip(rendered.IconButton),
    Modal: {
      // Rendered inside a portal, so not reachable by a server render. Read from
      // src/widgets/modal/modal.tsx.
      backdrop: { hooks: ['infonomic-modal-backdrop'], keys: ['backdrop'] },
      wrapper: { hooks: ['infonomic-modal-wrapper'], keys: ['modal-wrapper'] },
      ...strip(rendered.Modal),
    },
  },
  // Read from the class:list in button.astro and icon-button.astro: bare hooks
  // beside the module classes, and no infonomic-* hooks.
  astro: {
    Button: { hooks: ['button', '<variant>', '<size>', '<intent>'] },
    IconButton: { hooks: ['icon-button', '<variant>', '<size>', '<intent>'] },
  },
}
const file = resolve(import.meta.dirname, '../fixtures/class-output.json')
writeFileSync(file, `${JSON.stringify(baseline, null, 2)}\n`)
console.log(`recorded ${file}`)
