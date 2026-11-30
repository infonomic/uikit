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
import { readFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'

import { files, root, src } from './helpers/css-modules.mjs'
import { MODULE_KEY_PREFIX } from './helpers/css-stub.mjs'
import { buttonCases, caseName, renderReact } from './helpers/render-dist.mjs'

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

test('React components build their classes from the helpers', () => {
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
    const css = {
      Button: readFileSync(resolve(root, 'dist/css/button.css'), 'utf8'),
      IconButton: readFileSync(resolve(root, 'dist/css/button.css'), 'utf8'),
      Modal: readFileSync(resolve(root, 'dist/css/modal.css'), 'utf8'),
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
    for (const name of ['button', 'modal']) {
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
      const dir = dirname(resolve(root, 'dist', entry.match(/'\.\.\/(.+)'/)[1]))
      for (const declaration of [`${name}.module.css.d.ts`, `${name}.module.d.css.ts`])
        assert.match(readFileSync(resolve(dir, declaration), 'utf8'), /readonly "[\w-]+": string/)
    }
  }
)

test('built class helpers import nothing from the React side', buildCheck, () => {
  const dist = resolve(root, 'dist')
  const helpers = files(dist).filter((f) => f.endsWith('.classes.js'))
  assert.ok(helpers.length >= 2, 'found the built helpers')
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
  for (const helper of helpers)
    for (const file of reach(helper))
      assert.ok(
        /\.(classes|contract|module)\.js$/.test(file),
        `${relative(dist, helper)} reaches ${relative(dist, file)}, which is not a class map or contract`
      )
})
