/**
 * Renders the built React components and reports, per element of interest, the
 * public hooks and the module keys in its class attribute. Needs `pnpm build`.
 */
import './css-stub.mjs'

import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

import { createElement as h } from 'react'

import { renderToStaticMarkup } from 'react-dom/server'

const dist = resolve(import.meta.dirname, '../../dist')
const load = (path) => import(pathToFileURL(resolve(dist, path)).href)

/** Class tokens of the first element in `html`, split into hooks and module keys. */
export function splitClasses(html, map) {
  const tokens = (html.match(/class="([^"]*)"/)?.[1] ?? '').split(/\s+/).filter(Boolean)
  const keysByClass = new Map()
  for (const [key, value] of Object.entries(map)) {
    // A map lists some classes under two keys (`filled-weak` and `filledWeak`).
    if (!keysByClass.has(value) || key.includes('-')) keysByClass.set(value, key)
  }
  return {
    hooks: tokens.filter((t) => !keysByClass.has(t)),
    keys: tokens.filter((t) => keysByClass.has(t)).map((t) => keysByClass.get(t)),
    generated: tokens.filter((t) => keysByClass.has(t)),
  }
}

export const intents = ['primary', 'secondary', 'noeffect', 'success', 'info', 'warning', 'danger']
export const variants = ['filled', 'filled-weak', 'outlined', 'gradient', 'text']
export const sizes = ['xs', 'sm', 'md', 'lg', 'xl']

/**
 * Intent, variant and size map to independent classes, so the matrix varies one
 * at a time from the defaults rather than taking the full product.
 */
export const buttonCases = [
  {},
  ...intents.map((intent) => ({ intent })),
  ...variants.map((variant) => ({ variant })),
  ...sizes.map((size) => ({ size })),
  { fullWidth: true },
  { intent: 'danger', variant: 'outlined', size: 'lg', fullWidth: true },
]
export const iconButtonCases = [
  {},
  { square: true },
  { round: false },
  { intent: 'danger', variant: 'outlined', size: 'lg' },
]
export const caseName = (props) => JSON.stringify(props)

export async function renderReact() {
  const { Button } = await load('components/button/button.js')
  const { IconButton } = await load('components/button/icon-button.js')
  const { default: buttonMap } = await load('components/button/button.module.js')
  const { default: modalMap } = await load('widgets/modal/modal.module.js')
  const modal = {
    container: (await load('widgets/modal/modal-container.js')).ModalContainer,
    header: (await load('widgets/modal/modal-header.js')).ModalHeader,
    content: (await load('widgets/modal/modal-content.js')).ModalContent,
    actions: (await load('widgets/modal/modal-actions.js')).ModalActions,
  }
  const out = { Button: {}, IconButton: {}, Modal: {} }
  for (const props of buttonCases)
    out.Button[caseName(props)] = splitClasses(
      renderToStaticMarkup(h(Button, { ...props, ripple: false }, 'x')),
      buttonMap
    )
  for (const props of iconButtonCases)
    out.IconButton[caseName(props)] = splitClasses(
      renderToStaticMarkup(h(IconButton, { ...props, ripple: false }, 'x')),
      buttonMap
    )
  for (const [part, Component] of Object.entries(modal))
    out.Modal[part] = splitClasses(renderToStaticMarkup(h(Component, null, 'x')), modalMap)
  return out
}
