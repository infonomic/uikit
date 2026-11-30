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
import { relative, resolve } from 'node:path'
import { test } from 'node:test'

import postcss from 'postcss'

import {
  canonical,
  classIndex,
  contractFiles,
  isModuleSelector,
  loadContract,
  plainClassGaps,
  src,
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

for (const file of contractFiles()) {
  const contract = await loadContract(file)
  test(`${contract.module}: every module rule has its documented plain-class selector`, () => {
    const gaps = gapsIn(read(contract.module), contract)
    assert.deepEqual(gaps, [], `in ${relative(src, file)}:\n${gaps.join('\n')}`)
  })
}
