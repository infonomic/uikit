/**
 * Class output guard. For each component that has class helpers:
 *
 *   (a) every public hook and module key recorded before the helpers existed
 *       is still emitted (tests/fixtures/class-output.json);
 *   (b) the documented `infonomic-*` hooks are emitted;
 *   (c) every generated class exists in the stylesheet shipped with it.
 *
 * Generated class names are not compared: they may change between builds.
 * The source checks run the helpers with module keys in place of generated
 * names. The build checks render the React components from dist/.
 */
import './helpers/css-stub.mjs'

import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, relative, resolve } from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'

import { files, root, src } from './helpers/css-modules.mjs'
import { MODULE_KEY_PREFIX } from './helpers/css-stub.mjs'
import {
  badgeCases,
  buttonCases,
  caseName,
  renderReact,
  sizes,
  textAreaCases,
} from './helpers/render-dist.mjs'

const buildCheck = { skip: process.env.CSS_BUILD_CHECK !== '1' }
const baseline = JSON.parse(
  readFileSync(resolve(import.meta.dirname, 'fixtures/class-output.json'), 'utf8')
)
const source = (path) => readFileSync(resolve(src, path), 'utf8')
const load = (path) => import(pathToFileURL(resolve(src, path)).href)

const tokens = (classes) => classes.split(/\s+/).filter(Boolean)
const split = (classes) => ({
  hooks: tokens(classes).filter((t) => !t.startsWith(MODULE_KEY_PREFIX)),
  keys: tokens(classes)
    .filter((t) => t.startsWith(MODULE_KEY_PREFIX))
    .map((t) => t.slice(MODULE_KEY_PREFIX.length)),
})
const missing = (expected, actual) => expected.filter((item) => !actual.includes(item))

test('buttonClasses keeps the recorded hooks and module keys', async () => {
  const { buttonClasses } = await load('components/button/button.classes.ts')
  for (const props of buttonCases) {
    const before = baseline.react.Button[caseName(props)]
    const after = split(buttonClasses(props))
    assert.deepEqual(missing(before.hooks, after.hooks), [], `hooks for ${caseName(props)}`)
    assert.deepEqual(missing(before.keys, after.keys), [], `module keys for ${caseName(props)}`)
  }
})

test('buttonClasses emits only documented hooks, and a hook for every choice', async () => {
  const { buttonClasses, buttonContract } = await load('components/button/button.classes.ts')
  const { plainClass, modifiers } = buttonContract.parts.root
  const documented = [plainClass, ...Object.values(modifiers).flatMap(Object.values)]
  for (const props of [...buttonCases, { shape: 'square' }, { shape: 'round' }]) {
    const { hooks } = split(buttonClasses(props))
    assert.ok(hooks.includes(plainClass))
    assert.deepEqual(missing(hooks, documented), [], `undocumented hook for ${caseName(props)}`)
  }
  assert.ok(split(buttonClasses({ fullWidth: true })).hooks.includes('infonomic-button-full-width'))
  assert.ok(split(buttonClasses({ shape: 'square' })).hooks.includes('infonomic-button-square'))
  assert.deepEqual(split(buttonClasses({ shape: 'round' })).keys.slice(-1), ['round'])
})

test('modalClasses gives every part its recorded hook and module key', async () => {
  const { modalClasses, modalContract } = await load('widgets/modal/modal.classes.ts')
  assert.deepEqual(Object.keys(modalClasses), Object.keys(modalContract.parts))
  for (const [part, classes] of Object.entries(modalClasses)) {
    const before = baseline.react.Modal[part]
    const after = split(classes)
    // `prose` on the header is the React component's own addition.
    const hooks = before.hooks.filter((hook) => hook.startsWith('infonomic-'))
    assert.deepEqual(after.hooks, hooks, `hooks for ${part}`)
    assert.deepEqual(after.keys, before.keys, `module key for ${part}`)
    assert.equal(after.hooks[0], modalContract.parts[part].plainClass)
  }
})

test('modalClasses are the same strings as before the factory', async () => {
  const { modalClasses } = await load('widgets/modal/modal.classes.ts')
  assert.deepEqual(
    { ...modalClasses },
    {
      backdrop: 'infonomic-modal-backdrop module:backdrop',
      wrapper: 'infonomic-modal-wrapper module:modal-wrapper',
      container: 'infonomic-modal-container module:modal-container',
      header: 'infonomic-modal-header module:modal-header',
      content: 'infonomic-modal-content module:modal-content',
      actions: 'infonomic-modal-actions module:modal-actions',
    }
  )
})

test('badgeClasses keeps the recorded output and defaults to the primary intent', async () => {
  const { badgeClasses, badgeContract } = await load('components/badge/badge.classes.ts')
  for (const props of badgeCases) {
    const before = baseline.react.Badge[caseName(props)]
    assert.deepEqual(split(badgeClasses(props)), before, `Badge ${caseName(props)}`)
  }
  assert.equal(badgeClasses(), badgeClasses({ intent: 'primary' }))
  assert.equal(badgeClasses({}), badgeClasses({ intent: 'primary' }))
  assert.equal(badgeClasses({ intent: undefined }), badgeClasses({ intent: 'primary' }))
  assert.equal(
    badgeClasses({ intent: 'danger' }),
    'infonomic-badge infonomic-badge-danger module:badge module:danger'
  )
  assert.deepEqual(
    Object.keys(badgeContract.parts.root.modifiers.intent),
    badgeCases.flatMap((props) => props.intent ?? [])
  )
})

test('selectClasses takes the public size and hides the popup module key', async () => {
  const { selectClasses, selectContract } = await load('components/inputs/select.classes.ts')
  assert.deepEqual(Object.keys(selectClasses), Object.keys(selectContract.parts))
  assert.equal(selectClasses.popup(), 'infonomic-select-popup module:popup')
  assert.equal(selectClasses.popup({}), 'infonomic-select-popup module:popup')
  for (const size of sizes)
    assert.equal(
      selectClasses.popup({ size }),
      `infonomic-select-popup infonomic-select-popup-${size} module:popup module:popup-${size}`
    )
  // The module key is not an accepted value: `size` is the public option.
  assert.equal(selectClasses.popup({ size: 'popup-sm' }), selectClasses.popup())
  for (const [part, value] of Object.entries(selectClasses)) {
    // The container was the React component's own hook before it became a part.
    const before = baseline.react.Select[part] ?? {
      hooks: ['infonomic-select-container'],
      keys: [],
    }
    const after = split(part === 'popup' ? value({ size: 'lg' }) : value)
    const keys = before.keys.map((key) => key.replace('<size>', 'lg'))
    assert.deepEqual(missing(before.hooks, after.hooks), [], `hooks for ${part}`)
    assert.deepEqual(after.keys, keys, `module keys for ${part}`)
    assert.equal(after.hooks[0], selectContract.parts[part].plainClass)
  }
})

test('textAreaClasses composes the Input classes and never emits "undefined"', async () => {
  const { textAreaClasses, textAreaContract } = await load('components/inputs/text-area.classes.ts')
  const { inputContract } = await load('components/inputs/input.contract.ts')
  const documented = [textAreaContract.parts.root, inputContract.parts.root].flatMap((part) => [
    part.plainClass,
    ...Object.values(part.modifiers).flatMap(Object.values),
  ])
  for (const props of textAreaCases) {
    const classes = textAreaClasses(props)
    const name = caseName(props)
    assert.ok(!/undefined|null|false/.test(classes), `${name}: ${classes}`)
    const before = baseline.react.TextArea[name]
    const after = split(classes)
    // `infonomic-text-area-<intent>` is not a documented hook: the intent
    // belongs to the composed Input. The React component keeps emitting it.
    const hooks = before.hooks.filter((hook) => documented.includes(hook))
    assert.deepEqual(missing(hooks, after.hooks), [], `hooks for ${name}`)
    assert.deepEqual(missing(before.keys, after.keys), [], `module keys for ${name}`)
    assert.deepEqual(missing(after.keys, before.keys), [], `no new module keys for ${name}`)
    assert.deepEqual(missing(after.hooks, documented), [], `undocumented hook for ${name}`)
    const variant = props.variant ?? 'outlined'
    const intent = props.intent ?? 'primary'
    for (const hook of [
      'infonomic-input',
      `infonomic-input-${variant}`,
      `infonomic-input-${intent}`,
      'infonomic-text-area',
      `infonomic-text-area-${variant}`,
    ])
      assert.ok(after.hooks.includes(hook), `${name} has ${hook}`)
    assert.equal(after.hooks.includes('infonomic-input-error'), props.error === true)
  }
  // The compiled text-area map has no `filled` or `outlined` key.
  assert.ok(!split(textAreaClasses({ variant: 'filled' })).keys.includes('text-area-filled'))
  assert.equal(
    textAreaClasses({ variant: 'filled' }),
    'infonomic-input infonomic-input-filled infonomic-input-primary module:input module:filled module:primary infonomic-text-area infonomic-text-area-filled module:text-area'
  )
})

test('helpers and contracts reach no package, in types or at run time', () => {
  // `import type` included: a helper's published declarations must resolve for
  // a consumer that has no React types installed.
  const reach = (file, seen = new Set()) => {
    if (seen.has(file)) return seen
    seen.add(file)
    const code = readFileSync(file, 'utf8')
    for (const [, specifier] of code.matchAll(/(?:from|import)\s*["']([^"']+)["']/g)) {
      if (specifier.endsWith('.css')) continue
      assert.ok(
        specifier.startsWith('.'),
        `${relative(src, file)} imports "${specifier}"; the class helpers reach it`
      )
      reach(resolve(dirname(file), specifier.replace(/\.js$/, '.ts')), seen)
    }
    return seen
  }
  const roots = files(src).filter((f) => /\.(classes|contract)\.ts$/.test(f))
  assert.ok(roots.length >= 47)
  for (const file of roots) reach(file)
})

test('every helper is built on the factory, and the factory is not published', () => {
  const helpers = files(src).filter((f) => f.endsWith('.classes.ts'))
  assert.ok(helpers.length >= 5)
  for (const helper of helpers)
    assert.match(readFileSync(helper, 'utf8'), /createPartClasses\(/, relative(src, helper))
  assert.ok(!source('react.ts').includes('part-classes'), 'not exported from the React entry')
})

test('React components build their classes from the helpers', () => {
  assert.ok(source('components/badge/badge.tsx').includes('badgeClasses({ intent })'))
  const select = source('components/inputs/select.tsx')
  for (const use of [
    'className={selectClasses.positioner}',
    'className={selectClasses.popup({ size })}',
    'className={selectClasses.list}',
    'className={selectClasses.scrollArrow}',
    'cx(selectClasses.item, className)',
    'className={selectClasses.itemIndicator}',
    'cx(selectClasses.container, containerClassName)',
  ])
    assert.ok(select.includes(use), `Select has ${use}`)
  assert.ok(!select.includes('select.module.css'), 'Select reads classes through the helper only')
  assert.match(
    source('components/button/button.tsx'),
    /buttonClasses\(\{ variant, size, intent, fullWidth \}\)/
  )
  const iconButton = source('components/button/icon-button.tsx')
  for (const hook of ["'icon-button'", "'infonomic-button-square'", "'infonomic-button-round'"])
    assert.ok(iconButton.includes(hook), `IconButton emits ${hook}`)
  const modal = source('widgets/modal/modal.tsx')
  assert.ok(modal.includes('className={modalClasses.backdrop}'))
  assert.ok(modal.includes('className={modalClasses.wrapper}'))
  for (const part of ['container', 'header', 'content', 'actions'])
    assert.ok(
      source(`widgets/modal/modal-${part}.tsx`).includes(`modalClasses.${part}`),
      `Modal ${part} uses modalClasses.${part}`
    )
  assert.ok(source('widgets/modal/modal-header.tsx').includes("'prose'"), 'header keeps prose')
})

test('Astro Button keeps its bare hooks and adds the documented ones', () => {
  const button = source('components/button/button.astro')
  const lists = [...button.matchAll(/class:list=\{\[([\s\S]*?)\]\}/g)].map((m) => m[1])
  assert.equal(lists.length, 2, 'button and anchor branches')
  for (const list of lists) {
    const items = list.split(',').map((item) => item.trim())
    for (const bare of ["'button'", 'variant', 'size', 'intent'])
      assert.ok(items.includes(bare), `Astro Button still emits ${bare}`)
    assert.ok(list.includes('buttonClasses({ variant, size, intent, fullWidth })'))
  }
  const iconButton = source('components/button/icon-button.astro')
  const [list] = [...iconButton.matchAll(/class:list=\{\[([\s\S]*?)\]\}/g)].map((m) => m[1])
  const items = list.split(',').map((item) => item.trim())
  for (const bare of ["'icon-button'", 'variant', 'size', 'intent'])
    assert.ok(items.includes(bare), `Astro IconButton still emits ${bare}`)
  // Mixing the host-compiled module with the packaged map would break compound
  // selectors such as `.button.square`, so neither file may import the raw module.
  for (const file of [button, iconButton])
    assert.ok(!/from '\.\/button\.module\.css'/.test(file), 'uses the packaged class map')
})

test(
  'built React components keep the recorded output and match their stylesheets',
  buildCheck,
  async () => {
    const rendered = await renderReact()
    const sheet = (name) => readFileSync(resolve(root, `dist/css/${name}.css`), 'utf8')
    const css = {
      Button: sheet('button'),
      IconButton: sheet('button'),
      Modal: sheet('modal'),
      Badge: sheet('badge'),
      TextArea: sheet('input') + sheet('text-area'),
    }
    for (const [component, cases] of Object.entries(rendered))
      for (const [name, after] of Object.entries(cases)) {
        const before = baseline.react[component][name]
        assert.deepEqual(missing(before.hooks, after.hooks), [], `${component} ${name} hooks`)
        assert.deepEqual(missing(before.keys, after.keys), [], `${component} ${name} module keys`)
        for (const generated of after.generated)
          assert.ok(css[component].includes(`.${generated}`), `${component} ${name}: .${generated}`)
      }
    assert.ok(rendered.IconButton['{}'].hooks.includes('infonomic-button-round'))
    assert.ok(rendered.IconButton['{"square":true}'].hooks.includes('infonomic-button-square'))
  }
)

test(
  'the classes entries and css-only entries are built for each component',
  buildCheck,
  async () => {
    const names = files(resolve(root, 'src'))
      .filter((f) => f.endsWith('.classes.ts'))
      .map((f) => basename(f, '.classes.ts'))
    for (const name of ['button', 'modal', 'badge', 'select', 'text-area'])
      assert.ok(names.includes(name), `${name} has helpers`)
    assert.deepEqual(
      readdirSync(resolve(root, 'dist/classes'))
        .filter((f) => f.endsWith('.js'))
        .sort(),
      names.map((name) => `${name}.js`).sort(),
      'one entry per helper file, and nothing else (the factory is internal)'
    )
    for (const name of names) {
      const entry = readFileSync(resolve(root, `dist/classes/${name}.js`), 'utf8')
      assert.match(entry, new RegExp(`${name}\\.classes\\.js`))
      assert.equal(
        readFileSync(resolve(root, `dist/classes/${name}.d.ts`), 'utf8'),
        entry,
        'declarations re-export the same module'
      )
      assert.match(
        readFileSync(resolve(root, `dist/css/${name}.css`), 'utf8'),
        /@layer infonomic-components/
      )
      // Exact-key declarations for the class map, under both names TypeScript
      // resolves: "bundler" and "node16" / "nodenext".
      const target = resolve(root, 'dist', entry.match(/'\.\.\/(.+)'/)[1])
      const dir = dirname(target)
      // Declarations are emitted only for files the build's tsconfig includes.
      assert.ok(existsSync(target.replace(/\.js$/, '.d.ts')), `${name} helpers have declarations`)
      for (const declaration of [`${name}.module.css.d.ts`, `${name}.module.d.css.ts`])
        assert.match(readFileSync(resolve(dir, declaration), 'utf8'), /readonly "[\w-]+": string/)
    }
  }
)

test(
  'built helpers emit only classes their stylesheets define, and never "undefined"',
  buildCheck,
  async () => {
    const dist = (path) => import(pathToFileURL(resolve(root, 'dist', path)).href)
    const sheet = (name) => readFileSync(resolve(root, `dist/css/${name}.css`), 'utf8')
    const { badgeClasses } = await dist('classes/badge.js')
    const { selectClasses } = await dist('classes/select.js')
    const { textAreaClasses } = await dist('classes/text-area.js')
    const { modalClasses } = await dist('classes/modal.js')
    const { buttonClasses } = await dist('classes/button.js')
    const outputs = {
      badge: badgeCases.map((props) => badgeClasses(props)),
      select: [
        ...sizes.map((size) => selectClasses.popup({ size })),
        ...Object.values(selectClasses).map((v) => (typeof v === 'function' ? v() : v)),
      ],
      modal: Object.values(modalClasses),
      button: [...buttonCases, { shape: 'square' }, { shape: 'round' }].map((props) =>
        buttonClasses(props)
      ),
    }
    const check = (classes, css, label) => {
      assert.ok(!/undefined|null|false/.test(classes), `${label}: ${classes}`)
      const generated = tokens(classes).filter((token) => !token.startsWith('infonomic-'))
      for (const token of generated) assert.ok(css.includes(`.${token}`), `${label}: .${token}`)
    }
    for (const [name, list] of Object.entries(outputs))
      for (const classes of list) check(classes, sheet(name), name)
    // A text area's generated classes come from two stylesheets. Its own has no
    // rule for `filled` or `outlined`, so those choices add a plain hook only.
    const textArea = sheet('input') + sheet('text-area')
    for (const props of textAreaCases) check(textAreaClasses(props), textArea, 'text-area')
    const filled = tokens(textAreaClasses({ variant: 'filled' }))
    assert.ok(filled.includes('infonomic-text-area-filled'))
    assert.equal(filled.filter((token) => !token.startsWith('infonomic-')).length, 4)
  }
)

test(
  'the css stub gives every source module the keys the compiler gives it',
  buildCheck,
  async () => {
    // Every module, not only those with helpers: a module joins the source
    // tests the day its helper is written, and the stub has to be right then.
    const modules = files(src).filter((f) => f.endsWith('.module.css'))
    assert.ok(modules.length >= 44)
    for (const module of modules) {
      const built = resolve(root, 'dist', relative(src, module).replace(/\.css$/, '.js'))
      const { default: stub } = await import(pathToFileURL(module).href)
      const { default: compiled } = await import(pathToFileURL(built).href)
      assert.deepEqual(
        Object.keys(stub).sort(),
        Object.keys(compiled).sort(),
        relative(src, module)
      )
    }
  }
)

test('the accordion still ships the keyframes whose names 7.0.0 published', buildCheck, () => {
  // The panel animates with a transition now, but the keyframe names are keys
  // of the published class map. Each must still be a key, in the map and in
  // its declarations, and name a @keyframes rule that the stylesheet ships.
  const dir = resolve(root, 'dist/components/accordion')
  const map = readFileSync(resolve(dir, 'accordion.module.js'), 'utf8')
  const sheet = readFileSync(resolve(root, 'dist/css/accordion.css'), 'utf8')
  for (const key of ['accordionSlideDown', 'accordionSlideUp']) {
    const generated = map.match(new RegExp(`${key}:\\s*"([\\w-]+)"`))?.[1]
    assert.ok(generated, `${key} is a key of the class map`)
    assert.ok(
      new RegExp(`@keyframes ${generated}\\s*\\{`).test(sheet),
      `${key} names a @keyframes rule in the shipped stylesheet`
    )
    for (const declaration of ['accordion.module.css.d.ts', 'accordion.module.d.css.ts'])
      assert.match(
        readFileSync(resolve(dir, declaration), 'utf8'),
        new RegExp(`readonly "${key}": string`)
      )
  }
})

test('the ripple entry is published and imports nothing', buildCheck, async () => {
  const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))
  const entry = pkg.exports['./ripple']
  assert.ok(entry, 'package.json exports ./ripple')
  for (const file of [entry.types, entry.import, entry.default])
    assert.ok(existsSync(resolve(root, file)), `${file} is built`)
  // Any framework imports this entry, so it may reach no package and no other
  // file: React, Base UI and the rest stay out of that consumer's bundle.
  const code = readFileSync(resolve(root, entry.import), 'utf8')
  assert.deepEqual([...code.matchAll(/(?:from|import)\s*["']([^"']+)["']/g)], [])
  const types = readFileSync(resolve(root, entry.types), 'utf8')
  assert.doesNotMatch(types, /from\s*["']/)
  const ripple = await import(pathToFileURL(resolve(root, entry.import)).href)
  assert.equal(typeof ripple.attachRipple, 'function')
  assert.equal(typeof ripple.Ripple, 'function')
})

test('the React Button marks itself so a shared ripple listener skips it', () => {
  const button = readFileSync(resolve(root, 'src/components/button/button.tsx'), 'utf8')
  assert.match(button, /'data-ripple': ripple === true \? 'self' : 'false'/)
  const ripple = readFileSync(resolve(root, 'src/lib/ripple.ts'), 'utf8')
  assert.match(ripple, /\[data-ripple="self"\]/)
  assert.match(ripple, /\[data-ripple="false"\]/)
})

test('built class helpers import nothing from the React side', buildCheck, () => {
  const dist = resolve(root, 'dist')
  const helpers = files(dist).filter((f) => f.endsWith('.classes.js'))
  assert.ok(helpers.length >= 5, 'found the built helpers')
  // The shared factory is followed like any other file a helper reaches, so it
  // may import nothing from a package either.
  const FACTORY = 'core/part-classes.js'
  /** Every JS module a helper reaches, following relative imports. */
  const reach = (file, seen = new Set()) => {
    if (seen.has(file)) return seen
    seen.add(file)
    const code = readFileSync(file, 'utf8')
    for (const [, specifier] of code.matchAll(/(?:from|import)\s*["']([^"']+)["']/g)) {
      if (specifier.endsWith('.css')) continue
      assert.ok(
        specifier.startsWith('.'),
        `${relative(dist, file)} imports the package "${specifier}"; helpers may only import their own files`
      )
      reach(resolve(dirname(file), specifier), seen)
    }
    return seen
  }
  for (const helper of helpers) {
    assert.ok(
      reach(helper).has(resolve(dist, FACTORY)),
      `${relative(dist, helper)} is built on the factory`
    )
    for (const file of reach(helper))
      assert.ok(
        /\.(classes|contract|module)\.js$/.test(file) || relative(dist, file) === FACTORY,
        `${relative(dist, helper)} reaches ${relative(dist, file)}, which is not a class map, a contract or the factory`
      )
  }
})
