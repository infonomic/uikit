/**
 * Checks that hold for every `*.classes.ts` helper, whatever its shape, read
 * against the component's contract:
 *
 *   - it exports `<name>Classes`, `<name>Styles` and `<name>Contract`;
 *   - a part map has exactly the contract's parts; a single function is the
 *     recipe for the `root` part;
 *   - every part's output carries its plain hook and generated class, emits
 *     only hooks and module keys the contract documents for that part (or for
 *     a part it composes), and never the text `undefined`;
 *   - every documented hook of a part can be produced by the helper;
 *   - no component reads a class map directly once its helper exists;
 *   - (build) every element of every recorded scene keeps the hooks and module
 *     keys it had before the component moved to its helper.
 */
import './helpers/css-stub.mjs'

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { basename, dirname, relative, resolve } from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'

import { contractFiles, files, loadContract, setInKit, src } from './helpers/css-modules.mjs'
import { MODULE_KEY_PREFIX } from './helpers/css-stub.mjs'
import { helperCases, variableCases } from './helpers/helper-cases.mjs'
import { bundle, renderScenes } from './helpers/scenes.mjs'

const buildCheck = { skip: process.env.CSS_BUILD_CHECK !== '1' }
const baseline = JSON.parse(
  readFileSync(resolve(import.meta.dirname, 'fixtures/class-output.json'), 'utf8')
)
const helpers = files(src).filter((f) => f.endsWith('.classes.ts'))
const contracts = new Map()
for (const file of contractFiles()) {
  const contract = await loadContract(file)
  contracts.set(contract.name, contract)
}

const tokens = (classes) => classes.split(/\s+/).filter(Boolean)
const isKey = (token) => token.startsWith(MODULE_KEY_PREFIX)
const missing = (expected, actual) => expected.filter((item) => !actual.includes(item))
const ownHooks = (part) => [
  part.plainClass,
  ...Object.values(part.modifiers ?? {}).flatMap(Object.values),
]
const ownKeys = (part) => [
  ...(part.moduleClass ? [part.moduleClass] : []),
  ...Object.values(part.modifiers ?? {}).flatMap(Object.keys),
]
/** The part and every part it composes. */
const withComposed = (part) => [
  part,
  ...(part.composes ?? []).map((c) => contracts.get(c.component).parts[c.part]),
]

for (const file of helpers) {
  const name = basename(file, '.classes.ts')
  test(`${relative(src, file)}: matches its contract`, async () => {
    const exported = await import(pathToFileURL(file).href)
    const pick = (suffix) => {
      const names = Object.keys(exported).filter((key) => key.endsWith(suffix))
      assert.equal(names.length, 1, `one export ending in ${suffix}, found ${names}`)
      return exported[names[0]]
    }
    const helper = pick('Classes')
    const styles = pick('Styles')
    const contract = pick('Contract')
    assert.equal(contract, contracts.get(contract.name), 'exports the contract itself')

    const shape = typeof helper === 'function' ? { root: helper } : helper
    if (typeof helper === 'function')
      assert.ok(contract.parts.root, 'a recipe is for the root part')
    else assert.deepEqual(Object.keys(shape), Object.keys(contract.parts), 'one entry per part')

    for (const [partName, value] of Object.entries(shape)) {
      const part = contract.parts[partName]
      const label = `${name}.${partName}`
      const parts = withComposed(part)
      const allowedHooks = parts.flatMap(ownHooks)
      const allowedKeys = parts.flatMap(ownKeys)
      let outputs
      if (typeof value === 'function') {
        const cases = helperCases[label]
        assert.ok(cases, `${label} is a function: add its cases to tests/helpers/helper-cases.mjs`)
        outputs = [value(), value({}), ...cases.map((options) => value(options))]
      } else {
        assert.equal(typeof value, 'string', `${label} is a string or a function`)
        assert.equal(helperCases[label], undefined, `${label} is a string and takes no cases`)
        outputs = [value]
      }
      const produced = new Set()
      for (const classes of outputs) {
        assert.ok(!/undefined|null|false|\[object/.test(classes), `${label}: ${classes}`)
        const hooks = tokens(classes).filter((token) => !isKey(token))
        const keys = tokens(classes)
          .filter(isKey)
          .map((token) => token.slice(MODULE_KEY_PREFIX.length))
        assert.ok(hooks.includes(part.plainClass), `${label} has ${part.plainClass}: ${classes}`)
        if (part.moduleClass != null && Object.hasOwn(styles, part.moduleClass))
          assert.ok(keys.includes(part.moduleClass), `${label} has its generated class: ${classes}`)
        assert.deepEqual(missing(hooks, allowedHooks), [], `${label}: undocumented hook`)
        assert.deepEqual(missing(keys, allowedKeys), [], `${label}: undocumented module key`)
        assert.equal(new Set(hooks).size, hooks.length, `${label}: no repeated hook`)
        for (const hook of hooks) produced.add(hook)
      }
      assert.deepEqual(
        missing(ownHooks(part), [...produced]),
        [],
        `${label}: documented hooks the helper cannot produce`
      )
    }
  })
}

for (const file of helpers) {
  const name = basename(file, '.classes.ts')
  test(`${relative(src, file)}: returns only documented CSS variables`, async () => {
    const exported = await import(pathToFileURL(file).href)
    const names = Object.keys(exported).filter((key) => key.endsWith('Variables'))
    if (names.length === 0) {
      assert.equal(variableCases[name], undefined, `${name} has variable cases but no function`)
      return
    }
    assert.equal(names.length, 1)
    const variables = exported[names[0]]
    const contract = Object.values(exported).find((value) => value?.parts && value?.module)
    const documented = Object.values(contract.parts).flatMap((part) => [
      ...(part.suppliedVariables ?? []),
      ...(part.themingVariables ?? []),
    ])
    const cases = variableCases[name]
    assert.ok(cases, `${name}: add its cases to variableCases in tests/helpers/helper-cases.mjs`)
    const produced = new Set()
    for (const options of [undefined, {}, ...cases]) {
      const result = variables(options)
      for (const [key, value] of Object.entries(result)) {
        assert.match(key, /^--[a-z][a-z0-9-]*$/, `${name}: ${key}`)
        assert.equal(typeof value, 'string', `${name}: ${key} is a string`)
        assert.ok(value !== '' && !/undefined|null|NaN/.test(value), `${name}: ${key}: ${value}`)
        // A token the kit defines (`--ring-color`) is the kit's to reassign and
        // is not listed in a contract; anything else must be.
        assert.ok(
          documented.includes(key) || setInKit.has(key),
          `${name}: ${key} is neither in the contract nor a kit token`
        )
        produced.add(key)
      }
    }
    assert.ok(produced.size > 0, `${name}: the cases set no variable`)
  })
}

test('variable helpers return exactly the variables their options ask for', async () => {
  const load = (path) => import(pathToFileURL(resolve(src, path)).href)
  for (const [file, fn, name] of [
    ['loaders/ellipses.classes.ts', 'loaderEllipsisVariables', 'ellipsis'],
    ['loaders/ring.classes.ts', 'loaderRingVariables', 'ring'],
    ['loaders/spinner.classes.ts', 'loaderSpinnerVariables', 'spinner'],
  ]) {
    const variables = (await load(file))[fn]
    const size = `--loader-${name}-size`
    const color = `--loader-${name}-color`
    assert.deepEqual(variables(), {}, `${fn}()`)
    assert.deepEqual(variables({}), {}, `${fn}({})`)
    assert.deepEqual(variables({ size: undefined, color: undefined }), {})
    assert.deepEqual(variables({ color: '' }), {}, 'an empty colour sets nothing')
    assert.deepEqual(variables({ size: 24 }), { [size]: '24px' }, 'a number is pixels')
    assert.deepEqual(variables({ size: 0 }), { [size]: '0px' }, 'zero is a size')
    assert.deepEqual(variables({ size: '2rem' }), { [size]: '2rem' }, 'a string is used as given')
    assert.deepEqual(variables({ color: 'red' }), { [color]: 'red' }, 'colour alone')
    assert.deepEqual(
      variables({ size: '1.5em', color: 'var(--primary-500)' }),
      { [size]: '1.5em', [color]: 'var(--primary-500)' },
      'both'
    )
  }
  const { comboButtonVariables } = await load('components/button/combo-button.classes.ts')
  assert.deepEqual(comboButtonVariables(), { '--ring-color': 'var(--ring-primary)' })
  assert.deepEqual(comboButtonVariables({}), { '--ring-color': 'var(--ring-primary)' })
  for (const intent of ['primary', 'secondary', 'noeffect', 'success', 'info', 'warning', 'danger'])
    assert.deepEqual(comboButtonVariables({ intent }), { '--ring-color': `var(--ring-${intent})` })
})

test('components pass their own part hooks to the shared children they render', () => {
  const source = (path) => readFileSync(resolve(src, path), 'utf8')
  const input = source('components/inputs/input.tsx')
  assert.ok(input.includes('className={inputClasses.label}'), 'React Input label')
  assert.ok(input.includes('className={inputClasses.helpText}'), 'React Input help text')
  assert.ok(
    source('components/inputs/checkbox.tsx').includes('className={checkboxClasses.errorText}'),
    'React Checkbox error text'
  )
  const astroInput = source('components/inputs/input.astro')
  assert.ok(astroInput.includes('class={inputClasses.label}'), 'Astro Input label')
  assert.ok(astroInput.includes('class={inputClasses.helpText}'), 'Astro Input help text')
  // Help and error text take the field's size in Astro as they do in React.
  assert.ok(astroInput.includes('<HelpText class={inputClasses.helpText} size={inputSize}'))
  assert.ok(astroInput.includes('size={inputSize} text={errorText ?? helpText}'))
  for (const name of ['help-text', 'error-text'])
    assert.match(source(`components/inputs/${name}.astro`), /TextClasses\(\{ size \}\)/, name)
  const astroCheckbox = source('components/inputs/checkbox.astro')
  assert.ok(astroCheckbox.includes('<HelpText size={size} text={helpText} />'))
  assert.match(astroCheckbox, /<ErrorText[^>]*size=\{size\}/)
  assert.ok(
    astroCheckbox.includes('class={checkboxClasses.errorText}'),
    'Astro Checkbox error text'
  )
  // The styled part is the label; the native `disabled` stays on the hidden input.
  assert.match(astroCheckbox, /data-disabled=\{disabled \? '' : undefined\}/)
  // A host can enable or disable the input after render. The script keeps the
  // label in step, or the box stays unclickable (`pointer-events: none`).
  assert.match(astroCheckbox, /toggleAttribute\('data-disabled', checkboxInput\.disabled\)/)
  assert.match(
    astroCheckbox,
    /new MutationObserver\(updateDisabled\)\.observe\(checkboxInput, \{[^}]*attributeFilter: \['disabled'\]/
  )
  assert.match(
    astroCheckbox,
    /<input\s+type="checkbox"[^>]*\sdisabled=\{disabled\}[^>]*\{\.\.\.rest\}/
  )
})

test('rendered parts carry their parent hook and the disabled state', buildCheck, async () => {
  const { createElement: h } = await import('react')
  const { renderToStaticMarkup } = await import('react-dom/server')
  const kit = await import(pathToFileURL(resolve(src, '../dist/react.js')).href)
  const render = (element) => renderToStaticMarkup(element)
  const classOf = (html, tag) =>
    (html.match(new RegExp(`<${tag}\\b[^>]*?\\sclass="([^"]*)"`)) ?? [])[1]

  const input = render(h(kit.Input, { id: 'i', name: 'i', label: 'L', helpText: 'help' }))
  for (const hook of ['infonomic-label', 'infonomic-input-label'])
    assert.ok(classOf(input, 'label').split(' ').includes(hook), `Input label has ${hook}`)
  for (const hook of ['infonomic-help-text', 'infonomic-input-help-text'])
    assert.ok(classOf(input, 'p').split(' ').includes(hook), `Input help text has ${hook}`)

  // A label takes the size of its field; on its own it has no size class.
  for (const size of ['sm', 'md', 'lg']) {
    const sized = render(h(kit.Input, { id: 'i', name: 'i', label: 'L', inputSize: size }))
    assert.ok(
      classOf(sized, 'label').split(' ').includes(`infonomic-label-${size}`),
      `Input ${size}`
    )
    const auto = render(
      h(kit.Autocomplete, { id: 'a', label: 'L', items: [], inputSize: size }, () => null)
    )
    assert.ok(
      classOf(auto, 'label').split(' ').includes(`infonomic-label-${size}`),
      `Autocomplete ${size}`
    )
  }
  assert.ok(
    classOf(input, 'label').split(' ').includes('infonomic-label-md'),
    'Input defaults to md'
  )
  const bare = render(h(kit.Label, { id: 'l', htmlFor: 'l', label: 'L' }))
  assert.ok(!/infonomic-label-(sm|md|lg)/.test(bare), 'a Label on its own has no size class')
  const textArea = render(h(kit.TextArea, { id: 't', name: 't', rows: 2, label: 'L' }))
  assert.ok(!/infonomic-label-(sm|md|lg)/.test(textArea), 'a TextArea has no size to pass')

  const checkbox = render(
    h(kit.Checkbox, { id: 'c', name: 'c', label: 'L', error: true, errorText: 'bad' })
  )
  for (const hook of ['infonomic-error-text', 'infonomic-checkbox-error-text'])
    assert.ok(classOf(checkbox, 'p').split(' ').includes(hook), `Checkbox error text has ${hook}`)

  // A chip rendered as another element has no native `disabled`; its disabled
  // styles match `data-disabled`.
  const tagOf = (html) => html.match(/^<[^>]*>/)[0]
  const span = tagOf(render(h(kit.Chip, { disabled: true, render: h('span') }, 'x')))
  assert.match(span, /^<span\b/)
  assert.match(span, /\sdata-disabled=""/)
  assert.match(span, /\saria-disabled="true"/)
  assert.match(span, /\sclass="[^"]*\bdisabled\b/)
  assert.ok(!/\sdisabled=""/.test(span), 'no native attribute on a span')
  const button = tagOf(render(h(kit.Chip, { disabled: true }, 'x')))
  assert.match(button, /\sdisabled=""/, 'a button keeps the native attribute')
  assert.match(button, /\sdata-disabled=""/)
  for (const enabled of [h(kit.Chip, null, 'x'), h(kit.Chip, { render: h('span') }, 'x')])
    assert.ok(!/data-disabled/.test(tagOf(render(enabled))), 'no data-disabled when enabled')
})

test('an Alert renders for every intent, with or without an icon for it', buildCheck, async () => {
  const { createElement: h } = await import('react')
  const { renderToStaticMarkup } = await import('react-dom/server')
  const { Alert } = await import(pathToFileURL(resolve(src, '../dist/react.js')).href)
  for (const intent of ['primary', 'secondary', 'noeffect', 'success', 'info', 'warning', 'danger'])
    for (const title of [undefined, 'Title']) {
      const html = renderToStaticMarkup(h(Alert, { intent, title }, 'message'))
      assert.match(html, new RegExp(`infonomic-alert-${intent}\\b`), `${intent} renders`)
      // `noeffect` is neutral and has no status icon; every other intent has one.
      assert.equal(html.includes('infonomic-alert-icon'), intent !== 'noeffect', `${intent} icon`)
      assert.ok(html.includes('infonomic-alert-close'), `${intent} keeps its close button`)
    }
})

test('helper cases name parts that exist', () => {
  const names = helpers.map((file) => basename(file, '.classes.ts'))
  for (const label of Object.keys(helperCases))
    assert.ok(names.includes(label.split('.')[0]), `${label}: no such helper`)
})

test('no component reads a class map directly once its helper exists', () => {
  const withHelper = new Set(helpers.map((file) => file.replace(/\.classes\.ts$/, '.module.css')))
  const sources = files(src).filter(
    (f) => /\.(tsx?|astro)$/.test(f) && !/\.(classes|contract|stories)\.tsx?$/.test(f)
  )
  for (const file of sources) {
    const code = readFileSync(file, 'utf8')
    for (const [, specifier] of code.matchAll(/from\s+['"]([^'"]+\.module\.css)['"]/g))
      assert.ok(
        !withHelper.has(resolve(dirname(file), specifier)),
        `${relative(src, file)} imports ${specifier}; use its class helper`
      )
  }
})

test(
  'rendered components keep the hooks and module keys recorded for them',
  buildCheck,
  async () => {
    const rendered = await renderScenes()
    const css = bundle()
    for (const [name, before] of Object.entries(baseline.scenes)) {
      const after = rendered[name]
      assert.ok(after, `scene ${name} still renders`)
      assert.deepEqual(
        after.map((element) => element.tag),
        before.map((element) => element.tag),
        `${name}: same elements`
      )
      before.forEach((element, index) => {
        const now = after[index]
        const where = `${name} <${element.tag}> #${index} (${now.hooks.join(' ')})`
        assert.deepEqual(missing(element.hooks, now.hooks), [], `${where}: lost a hook`)
        assert.deepEqual(missing(element.keys, now.keys), [], `${where}: lost a module key`)
        assert.ok(!now.hooks.some((hook) => /undefined|null|false/.test(hook)), where)
        // Icons are React components and are not in the plain-class bundle.
        now.generated.forEach((generated, i) => {
          if (now.keys[i].startsWith('icons:')) return
          assert.ok(css.includes(`.${generated}`), `${where}: .${generated} is in no stylesheet`)
        })
      })
    }
  }
)
