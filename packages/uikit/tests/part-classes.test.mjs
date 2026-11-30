/**
 * The internal factory behind every `*.classes.ts` helper: given a contract and
 * a class map, it assembles one part's plain hooks and generated classes for a
 * set of choices. It knows nothing about component props or defaults.
 */
import './helpers/css-stub.mjs'

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'

import { src } from './helpers/css-modules.mjs'

const file = resolve(src, 'core/part-classes.ts')
const { createPartClasses } = await import(pathToFileURL(file).href)

const contract = {
  name: 'Thing',
  module: 'components/thing/thing.module.css',
  parts: {
    root: {
      plainClass: 'infonomic-thing',
      moduleClass: 'thing',
      modifiers: {
        intent: { primary: 'infonomic-thing-primary', danger: 'infonomic-thing-danger' },
        size: { 'thing-sm': 'infonomic-thing-sm' },
        variant: { filled: 'infonomic-thing-filled' },
      },
    },
    label: { plainClass: 'infonomic-thing-label', moduleClass: 'label' },
    hookOnly: { plainClass: 'infonomic-thing-hook' },
  },
}
// As the compiler writes it: no `filled` key, because that rule is empty.
const styles = {
  thing: 'thing-a1',
  primary: 'primary-b2',
  danger: 'danger-c3',
  'thing-sm': 'sm-d4',
  label: 'label-e5',
}
const part = createPartClasses(contract, styles)

test('a part with no choices is its plain hook and its generated class', () => {
  assert.equal(part('label'), 'infonomic-thing-label label-e5')
  assert.equal(part('root'), 'infonomic-thing thing-a1')
  assert.equal(part('root', {}), 'infonomic-thing thing-a1')
})

test('choices add their plain hooks, then their generated classes, in the order given', () => {
  assert.equal(
    part('root', { intent: 'danger', size: 'thing-sm' }),
    'infonomic-thing infonomic-thing-danger infonomic-thing-sm thing-a1 danger-c3 sm-d4'
  )
  assert.equal(
    part('root', { size: 'thing-sm', intent: 'primary' }),
    'infonomic-thing infonomic-thing-sm infonomic-thing-primary thing-a1 sm-d4 primary-b2'
  )
})

test('an option that is not chosen adds nothing', () => {
  for (const none of [undefined, null, false])
    assert.equal(
      part('root', { intent: none, size: 'thing-sm' }),
      'infonomic-thing infonomic-thing-sm thing-a1 sm-d4'
    )
})

test('a documented choice with no generated class keeps its plain hook and never emits "undefined"', () => {
  assert.equal(
    part('root', { variant: 'filled' }),
    'infonomic-thing infonomic-thing-filled thing-a1'
  )
  assert.equal(
    createPartClasses(contract, {})('root', { intent: 'danger' }),
    'infonomic-thing infonomic-thing-danger'
  )
})

test('a choice the contract does not document adds nothing', () => {
  assert.equal(part('root', { intent: 'bogus' }), 'infonomic-thing thing-a1')
  assert.equal(part('root', { colour: 'danger' }), 'infonomic-thing thing-a1')
  // Names every object has must not be mistaken for options or choices.
  assert.equal(part('root', { constructor: 'name' }), 'infonomic-thing thing-a1')
  assert.equal(part('root', { intent: 'toString' }), 'infonomic-thing thing-a1')
  assert.equal(part('label', { intent: 'danger' }), 'infonomic-thing-label label-e5')
})

test('a part the kit gives a hook but no styles is the hook alone', () => {
  assert.equal(part('hookOnly'), 'infonomic-thing-hook')
})

test('an unknown part is an error, not an empty class', () => {
  assert.throws(() => part('missing'), /Thing has no part "missing"/)
})

test('the factory imports nothing at run time', () => {
  const imports = [...readFileSync(file, 'utf8').matchAll(/^import\s+(?!type\b).*$/gm)].map(
    (m) => m[0]
  )
  assert.deepEqual(imports, [])
})
