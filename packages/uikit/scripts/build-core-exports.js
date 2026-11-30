/**
 * Builds the framework-neutral entries:
 *
 *   dist/css/<name>.css            the compiled stylesheet of every component
 *                                  that has a `*.contract.ts`
 *   dist/classes/<name>.js|.d.ts   re-exports the class helpers of every
 *                                  component that has a `*.classes.ts`
 *   <module>.module.css.d.ts       exact keys for the component's class map,
 *   <module>.module.d.css.ts       under both names TypeScript may look for
 *
 * The flat directories let package.json use two wildcard exports
 * (`./classes/*` and `./css/*.css`) although components live under
 * components/, widgets/ and loaders/. Runs after `rslib build`.
 */
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const src = join(root, 'src')
const dist = join(root, 'dist')

const find = (dir, suffix) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return find(path, suffix)
    return entry.name.endsWith(suffix) ? [path] : []
  })

const fail = (message) => {
  console.error(`❌ ${message}`)
  process.exit(1)
}

/** `import './x_module.css'` cannot run in node; read the map as text instead. */
async function readKeys(mapFile) {
  const source = readFileSync(mapFile, 'utf8')
  const body = source.replace(/^import\s+["'][^"']+\.css["'];?\s*$/gm, '')
  const url = `data:text/javascript;base64,${Buffer.from(body).toString('base64')}`
  return Object.keys((await import(url)).default)
}

console.log('🚀 Building framework-neutral class and css entries')

for (const dir of ['classes', 'css']) {
  rmSync(join(dist, dir), { recursive: true, force: true })
  mkdirSync(join(dist, dir), { recursive: true })
}

// A stylesheet entry for every component that has a contract, whether or not
// it has class helpers yet: plain-class users need only the CSS.
const sheets = new Map()
for (const file of find(src, '.contract.ts').sort()) {
  const name = basename(file, '.contract.ts')
  const dir = relative(src, dirname(file)).replace(/\\/g, '/')
  if (sheets.has(name)) fail(`two components are named "${name}": ${sheets.get(name)} and ${dir}`)
  sheets.set(name, dir)
  const css = join(dist, dir, `${name}_module.css`)
  if (!existsSync(css)) fail(`${relative(root, css)} is missing; run rslib build first`)
  copyFileSync(css, join(dist, 'css', `${name}.css`))
}

const seen = new Map()
for (const file of find(src, '.classes.ts').sort()) {
  const name = basename(file, '.classes.ts')
  const dir = relative(src, dirname(file)).replace(/\\/g, '/')
  if (seen.has(name)) fail(`two components are named "${name}": ${seen.get(name)} and ${dir}`)
  seen.set(name, dir)

  const helpers = join(dist, dir, `${name}.classes.js`)
  const map = join(dist, dir, `${name}.module.js`)
  const css = join(dist, dir, `${name}_module.css`)
  for (const built of [helpers, map, css])
    if (!existsSync(built)) fail(`${relative(root, built)} is missing; run rslib build first`)

  const target = `../${dir}/${name}.classes.js`
  writeFileSync(join(dist, 'classes', `${name}.js`), `export * from '${target}'\n`)
  writeFileSync(join(dist, 'classes', `${name}.d.ts`), `export * from '${target}'\n`)

  const keys = await readKeys(map)
  const members = keys.map((key) => `  readonly ${JSON.stringify(key)}: string`).join('\n')
  const declaration = `declare const styles: {\n${members}\n}\nexport default styles\n`
  // TypeScript looks for a different file name depending on the consumer's
  // module resolution: `x.module.css.d.ts` under "bundler", and
  // `x.module.d.css.ts` under "node16" / "nodenext". Ship both.
  writeFileSync(join(dist, dir, `${name}.module.css.d.ts`), declaration)
  writeFileSync(join(dist, dir, `${name}.module.d.css.ts`), declaration)
}

console.log(
  `✅ ${sheets.size} stylesheet entries; ${seen.size} class entries: ${[...seen.keys()].join(', ')}`
)
