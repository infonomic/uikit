/**
 * Builds dist/styles/components-vanilla.css, published as
 * `@infonomic/uikit/components.css`: the compiled stylesheet of every component
 * module in one file, for hosts that style hand-written markup with the plain
 * `infonomic-*` classes and do not import components.
 *
 * Every `*_module.css` in dist is included unless it is listed in `excluded`.
 * Runs after `rslib build`.
 */

import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { transform } from 'lightningcss'

const distDir = resolve(dirname(fileURLToPath(import.meta.url)), '../dist')
const outputFile = join(distDir, 'styles/components-vanilla.css')

/**
 * Modules left out, each with the reason. Their markup is produced by React,
 * so their classes cannot be used on hand-written HTML.
 */
export const excluded = {
  'components/inputs/calendar_module.css': 'classes map onto the DOM react-day-picker renders',
  'icons/icons_module.css': 'styles the React SVG icon components',
}

const find = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return find(path)
    return entry.name.endsWith('_module.css') ? [path] : []
  })

/** Every component stylesheet to bundle, as paths relative to dist, in a stable order. */
export const included = () =>
  find(distDir)
    // dist/css/ holds per-component copies of the same sheets.
    .map((file) => relative(distDir, file).replace(/\\/g, '/'))
    .filter((file) => !(file in excluded))
    .sort()

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log('🚀 Bundling component CSS for plain-class use...')
  const sources = included()
  if (sources.length === 0) {
    console.error('❌ No compiled component stylesheets found; run rslib build first')
    process.exit(1)
  }
  const css = sources.map((file) => readFileSync(join(distDir, file), 'utf8')).join('\n')
  const { code } = transform({
    filename: 'components-vanilla.css',
    code: Buffer.from(css),
    minify: true,
    sourceMap: false,
  })
  writeFileSync(outputFile, code)
  const skipped = Object.keys(excluded).length
  console.log(
    `✅ ${sources.length} component stylesheets bundled (${skipped} excluded): ${outputFile}`
  )
}
