/**
 * Anatomy contract guard. A `*.contract.ts` states what an adapter for any
 * framework must render for the component's stylesheet to apply: the parts,
 * their plain classes, and the state attributes and CSS variables the
 * behaviour layer supplies. This keeps each contract true to its stylesheet,
 * part by part and in both directions.
 */
import './helpers/css-stub.mjs'

import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { relative, resolve } from 'node:path'
import { test } from 'node:test'

import postcss from 'postcss'

import {
  classIndex,
  contractFiles,
  files,
  isModuleSelector,
  loadContract,
  parse,
  src,
  styleRules,
} from './helpers/css-modules.mjs'

/** Attributes that select a theme context, not a part's state. */
const contextAttributes = new Set(['data-theme'])

const all = (text, pattern) => [...text.matchAll(pattern)].map((m) => m[1])
const unwrap = (selector) => selector.replace(/:global\(((?:[^()]|\([^()]*\))*)\)/g, '$1')
const compounds = (selector) =>
  unwrap(selector)
    .split(/\s*[>+~]\s*|\s+/)
    .filter(Boolean)

/** Every custom property any kit stylesheet sets. */
const setInKit = new Set()
for (const file of files(src).filter((f) => f.endsWith('.css')))
  parse(file).walkDecls(/^--/, (decl) => setInKit.add(decl.prop))

/**
 * What a stylesheet actually asks of each part: `states` and `variables` by
 * part name, plus problems that belong to no part.
 */
function readSheet(sheet, contract) {
  const { partOf } = classIndex(contract)
  const found = Object.fromEntries(
    Object.keys(contract.parts).map((name) => [name, { states: new Set(), variables: new Set() }])
  )
  const problems = []
  for (const rule of styleRules(sheet)) {
    const plain = rule.selectors.filter((s) => !isModuleSelector(s))
    const touched = new Set()
    for (const selector of plain)
      for (const compound of compounds(selector)) {
        const parts = new Set(
          all(compound, /\.([\w-]+)/g)
            .map((c) => partOf.get(c))
            .filter(Boolean)
        )
        for (const part of parts) touched.add(part)
        for (const attribute of all(compound, /\[(data-[\w-]+)/g)) {
          if (parts.size > 0) for (const part of parts) found[part].states.add(attribute)
          else if (!contextAttributes.has(attribute))
            problems.push(`${attribute} is read outside any part: ${selector}`)
        }
      }
    rule.each((node) => {
      if (node.type !== 'decl') return
      for (const variable of all(node.value, /var\(\s*(--[\w-]+)/g)) {
        if (setInKit.has(variable)) continue
        if (touched.size === 0) problems.push(`${variable} is read outside any part`)
        for (const part of touched) found[part].variables.add(variable)
      }
    })
  }
  return { found, problems }
}

/** Differences between a contract and its stylesheet, as messages. */
function mismatches(sheet, contract) {
  const { found, problems } = readSheet(sheet, contract)
  const out = [...problems]
  for (const [name, part] of Object.entries(contract.parts)) {
    const states = new Set(part.states ?? [])
    const supplied = new Set(part.suppliedVariables ?? [])
    const theming = new Set(part.themingVariables ?? [])
    for (const state of found[name].states)
      if (!states.has(state)) out.push(`${name}: the stylesheet reads ${state}, not documented`)
    for (const state of states)
      if (!found[name].states.has(state))
        out.push(`${name}: ${state} is documented, but no rule reads it on this part`)
    for (const variable of found[name].variables)
      if (!supplied.has(variable) && !theming.has(variable))
        out.push(`${name}: the stylesheet reads ${variable}, which nothing in the kit sets`)
    for (const variable of [...supplied, ...theming]) {
      if (!found[name].variables.has(variable))
        out.push(`${name}: ${variable} is documented, but no rule on this part reads it`)
      if (setInKit.has(variable))
        out.push(`${name}: ${variable} is documented as set from outside, but the kit sets it`)
    }
  }
  return out
}

const modalFile = resolve(src, 'widgets/modal/modal.contract.ts')
const modal = await loadContract(modalFile)
const modalCss = readFileSync(resolve(src, modal.module), 'utf8')
const without = (contract, part, key) => ({
  ...contract,
  parts: { ...contract.parts, [part]: { ...contract.parts[part], [key]: undefined } },
})

test('a state missing from one part is reported even when another part documents it', () => {
  const found = mismatches(postcss.parse(modalCss), without(modal, 'backdrop', 'states'))
  assert.deepEqual(found, [
    'backdrop: the stylesheet reads data-starting-style, not documented',
    'backdrop: the stylesheet reads data-ending-style, not documented',
  ])
})

test('a state documented on the wrong part is reported', () => {
  const moved = {
    ...without(modal, 'backdrop', 'states'),
    parts: {
      ...without(modal, 'backdrop', 'states').parts,
      container: { ...modal.parts.container, states: ['data-starting-style'] },
    },
  }
  const found = mismatches(postcss.parse(modalCss), moved)
  assert.ok(
    found.includes(
      'container: data-starting-style is documented, but no rule reads it on this part'
    )
  )
})

test('an undocumented adapter-supplied variable is reported on its part', () => {
  const css = `${modalCss}\n:global(.infonomic-modal-container) { width: var(--anchor-width); }`
  assert.deepEqual(mismatches(postcss.parse(css), modal), [
    'container: the stylesheet reads --anchor-width, which nothing in the kit sets',
  ])
  const documented = {
    ...modal,
    parts: {
      ...modal.parts,
      container: { ...modal.parts.container, suppliedVariables: ['--anchor-width'] },
      wrapper: { ...modal.parts.wrapper, suppliedVariables: ['--anchor-width'] },
    },
  }
  assert.deepEqual(mismatches(postcss.parse(css), documented), [
    'wrapper: --anchor-width is documented, but no rule on this part reads it',
  ])
})

for (const file of contractFiles()) {
  const name = relative(src, file)
  test(`${name} matches its stylesheet`, async () => {
    const contract = await loadContract(file)
    assert.ok(contract, 'exports a contract object')
    const helpers = file.replace(/\.contract\.ts$/, '.classes.ts')
    assert.ok(existsSync(helpers), `${relative(src, helpers)} exists beside the contract`)

    const sheet = parse(resolve(src, contract.module))
    const { partOf } = classIndex(contract)
    const plainInCss = new Set(
      styleRules(sheet).flatMap((r) => r.selectors.flatMap((s) => all(s, /\.(infonomic-[\w-]+)/g)))
    )
    assert.deepEqual(
      [...partOf.keys()].filter((c) => !plainInCss.has(c)),
      [],
      'every documented plain class is styled'
    )
    assert.deepEqual(
      [...plainInCss].filter((c) => !partOf.has(c)),
      [],
      'every plain class in the stylesheet is documented'
    )
    assert.deepEqual(mismatches(sheet, contract), [])
  })
}
