/**
 * Plain-class support guard. See AGENTS.md "Styling conventions".
 *
 * Hand-written markup that uses only the documented `infonomic-*` classes must
 * be styled like a kit component. So every rule that matches through a module
 * class also needs a selector, in the same rule, that matches through the plain
 * classes the component's contract documents for those module classes, in the
 * same state and context.
 *
 * Covers every module that has a `*.contract.ts`.
 */
import './helpers/css-stub.mjs'

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { basename, relative, resolve } from 'node:path'
import { test } from 'node:test'

import postcss from 'postcss'

import {
  canonical,
  classIndex,
  contractFiles,
  files,
  isModuleSelector,
  loadContract,
  plainClassGaps,
  root,
  src,
  strayPlainSelectors,
} from './helpers/css-modules.mjs'

/** Module-only selectors that are allowed, each with a reason. */
const allowlist = [] // { module: 'components/…', selector: '…', reason: '…' }

const read = (module) => readFileSync(resolve(src, module), 'utf8')
const gapsIn = (css, contract) =>
  plainClassGaps(postcss.parse(css), contract)
    .filter(
      (gap) => !allowlist.some((a) => a.module === contract.module && a.selector === gap.selector)
    )
    .map((gap) => `${contract.module}:${gap.line}  ${gap.selector}  (${gap.reason})`)

const button = await loadContract(resolve(src, 'components/button/button.contract.ts'))
const modal = await loadContract(resolve(src, 'widgets/modal/modal.contract.ts'))

test('classifying a selector is repeatable', () => {
  for (let i = 0; i < 4; i++) {
    assert.equal(isModuleSelector('.root'), true)
    assert.equal(isModuleSelector(':global(.infonomic-button)'), false)
    assert.equal(isModuleSelector(':global(.dark) .backdrop'), true)
  }
})

test('equivalent selectors share a canonical form, different ones do not', () => {
  const index = classIndex(button)
  const same = (a, b) => assert.equal(canonical(a, index), canonical(b, index))
  const differ = (a, b) => assert.notEqual(canonical(a, index), canonical(b, index))
  same(':global(.infonomic-button):disabled', '.infonomic-button:disabled')
  same('.infonomic-button.infonomic-button-square', ':global(.infonomic-button-square)')
  same(':global(.dark .infonomic-button)', ':global(.dark) .infonomic-button')
  differ('.infonomic-button-primary', '.infonomic-button-secondary')
  differ('.infonomic-button:hover', '.infonomic-button')
  differ('.dark .infonomic-button', '.infonomic-button')
})

test('a swapped public hook is reported', () => {
  const swapped = read(button.module)
    .replaceAll('infonomic-button-primary', 'infonomic-button-TEMP')
    .replaceAll('infonomic-button-secondary', 'infonomic-button-primary')
    .replaceAll('infonomic-button-TEMP', 'infonomic-button-secondary')
  const gaps = gapsIn(swapped, button)
  assert.ok(gaps.length >= 2, 'both swapped intents are reported')
  assert.ok(gaps.some((gap) => gap.includes('expected .infonomic-button-primary')))
  assert.ok(gaps.some((gap) => gap.includes('expected .infonomic-button-secondary')))
})

test('a state rule without its plain-class selector is reported', () => {
  const css = read(modal.module).replace(
    /,\s*:global\(\.infonomic-modal-backdrop\)\[data-starting-style\],\s*:global\(\.infonomic-modal-backdrop\)\[data-ending-style\]/,
    ''
  )
  assert.notEqual(css, read(modal.module), 'the fixture edit applied')
  const gaps = gapsIn(css, modal)
  assert.equal(gaps.length, 2)
  assert.ok(gaps[0].includes('.backdrop[data-starting-style]'))
})

test('a module class the contract does not document is reported', () => {
  const gaps = gapsIn('.mystery, :global(.infonomic-button-mystery) { color: red }', button)
  assert.equal(gaps.length, 1)
  assert.ok(gaps[0].includes('no plain class documented for .mystery'))
})

test('a plain selector that uses an undocumented class is reported', () => {
  const toast =
    '.viewport.top-right .root, :global(.infonomic-toast-viewport.top-right .infonomic-toast-root) { opacity: 0 }'
  const contract = {
    module: 'toast',
    parts: {
      viewport: {
        plainClass: 'infonomic-toast-viewport',
        moduleClass: 'viewport',
        modifiers: { position: { 'top-right': 'infonomic-toast-top-right' } },
      },
      root: { plainClass: 'infonomic-toast-root', moduleClass: 'root' },
    },
  }
  const stray = strayPlainSelectors(postcss.parse(toast), contract)
  assert.equal(stray.length, 1)
  assert.match(stray[0].selector, /infonomic-toast-viewport\.top-right/)
})

for (const file of contractFiles()) {
  const contract = await loadContract(file)
  test(`${contract.module}: every module rule has its documented plain-class selector`, () => {
    const gaps = gapsIn(read(contract.module), contract)
    assert.deepEqual(gaps, [], `in ${relative(src, file)}:\n${gaps.join('\n')}`)
  })
  test(`${contract.module}: every plain-class selector has a module counterpart`, () => {
    const stray = strayPlainSelectors(postcss.parse(read(contract.module)), contract).map(
      (s) => `${contract.module}:${s.line}  ${s.selector}`
    )
    assert.deepEqual(
      stray,
      [],
      `plain selectors that match no module selector:\n${stray.join('\n')}`
    )
  })
}

const buildCheck = { skip: process.env.CSS_BUILD_CHECK !== '1' }

/** Modules that cannot be used from hand-written markup, and so have no contract. */
const reactOnly = ['components/inputs/calendar.module.css', 'icons/icons.module.css']

test('every module has a contract, apart from the documented React-only ones', async () => {
  const documented = new Set()
  for (const file of contractFiles()) documented.add((await loadContract(file)).module)
  const modules = files(src)
    .filter((f) => f.endsWith('.module.css'))
    .map((f) => relative(src, f))
  assert.deepEqual(
    modules.filter((m) => !documented.has(m)).sort(),
    reactOnly,
    'modules without a contract'
  )
})

test('the bundle and the per-component stylesheets cover every contract', buildCheck, async () => {
  const { excluded, included } = await import('../scripts/task-merge-vanilla-components-css.js')
  assert.deepEqual(
    Object.keys(excluded).sort(),
    reactOnly.map((m) => m.replace('.module.css', '_module.css')),
    'the bundle excludes exactly the React-only modules'
  )
  const bundle = readFileSync(resolve(root, 'dist/styles/components-vanilla.css'), 'utf8')
  for (const file of contractFiles()) {
    const contract = await loadContract(file)
    assert.ok(
      included().includes(contract.module.replace('.module.css', '_module.css')),
      `${contract.module} is in the bundle`
    )
    const single = readFileSync(
      resolve(root, 'dist/css', `${basename(file, '.contract.ts')}.css`),
      'utf8'
    )
    for (const part of Object.values(contract.parts)) {
      if (part.moduleClass == null) continue
      assert.ok(bundle.includes(`.${part.plainClass}`), `bundle styles .${part.plainClass}`)
      assert.ok(single.includes(`.${part.plainClass}`), `css/ entry styles .${part.plainClass}`)
    }
  }
})
