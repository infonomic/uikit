/**
 * Records the class output of the built React components as the baseline for
 * tests/class-output.test.mjs. Run only to capture behaviour that is known to
 * be correct, before a change:
 *
 *   pnpm build && node tests/helpers/record-class-output.mjs
 *
 * A component already in the fixture keeps its entry: its baseline is what it
 * emitted before it moved to the helpers, and recording it again would absorb
 * the hooks added since. Delete an entry by hand to record it afresh.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { renderReact } from './render-dist.mjs'
import { renderScenes } from './scenes.mjs'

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
    Badge: strip(rendered.Badge),
    TextArea: strip(rendered.TextArea),
    Select: {
      // Everything but the trigger renders inside a portal. Read from
      // src/components/inputs/select.tsx as it was before the helpers.
      positioner: { hooks: [], keys: ['positioner'] },
      popup: { hooks: [], keys: ['popup', 'popup-<size>'] },
      list: { hooks: [], keys: ['list'] },
      scrollArrow: { hooks: [], keys: ['scroll-arrow'] },
      item: { hooks: ['infonomic-select-item'], keys: ['select-item'] },
      itemIndicator: {
        hooks: ['infonomic-select-item-indicator'],
        keys: ['select-item-indicator'],
      },
    },
  },
  // Read from the class:list in button.astro and icon-button.astro: bare hooks
  // beside the module classes, and no infonomic-* hooks.
  astro: {
    Button: { hooks: ['button', '<variant>', '<size>', '<intent>'] },
    IconButton: { hooks: ['icon-button', '<variant>', '<size>', '<intent>'] },
  },
}
// Every element of each scene, in document order. A token ending in
// `undefined` is a defect of the component, not a hook to preserve.
const scenes = Object.fromEntries(
  Object.entries(await renderScenes()).map(([name, list]) => [
    name,
    list.map(({ tag, hooks, keys }) => ({
      tag,
      hooks: hooks.filter((hook) => !/undefined$/.test(hook)),
      keys,
    })),
  ])
)
const file = resolve(import.meta.dirname, '../fixtures/class-output.json')
const previous = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}
const added = Object.keys(baseline.react).filter((name) => !(name in (previous.react ?? {})))
baseline.react = { ...baseline.react, ...previous.react }
baseline.astro = { ...baseline.astro, ...previous.astro }
const addedScenes = Object.keys(scenes).filter((name) => !(name in (previous.scenes ?? {})))
baseline.scenes = { ...scenes, ...previous.scenes }
added.push(...addedScenes.map((name) => `scene ${name}`))
writeFileSync(file, `${JSON.stringify(baseline, null, 2)}\n`)
console.log(`recorded ${added.join(', ') || 'nothing new'} in ${file}`)
