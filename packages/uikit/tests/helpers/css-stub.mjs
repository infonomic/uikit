/**
 * Lets node import kit modules that import CSS.
 *
 *   - `*.module.css` (source) resolves to a map whose values are `module:<key>`,
 *     so a test can see which module keys a recipe selected.
 *   - any other `.css` (the compiled sheets imported by dist class maps)
 *     resolves to an empty module.
 *   - a relative `./x.js` specifier with no file falls back to `./x.ts`, the way
 *     the bundler resolves the kit's source imports.
 */
import { existsSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { fileURLToPath } from 'node:url'

export const MODULE_KEY_PREFIX = 'module:'

const moduleMap = `export default new Proxy({}, {
  get: (_, key) => (typeof key === 'string' ? '${MODULE_KEY_PREFIX}' + key : undefined),
})`

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.endsWith('.css')) {
      const url = new URL(specifier, context.parentURL).href
      return { url, shortCircuit: true, format: 'module' }
    }
    if (specifier.startsWith('.') && specifier.endsWith('.js') && context.parentURL) {
      const js = new URL(specifier, context.parentURL)
      if (js.protocol === 'file:' && !existsSync(fileURLToPath(js))) {
        const ts = new URL(specifier.replace(/\.js$/, '.ts'), context.parentURL)
        if (existsSync(fileURLToPath(ts))) return nextResolve(ts.href, context)
      }
    }
    return nextResolve(specifier, context)
  },
  load(url, context, nextLoad) {
    if (url.endsWith('.module.css'))
      return { format: 'module', source: moduleMap, shortCircuit: true }
    if (url.endsWith('.css')) return { format: 'module', source: 'export {}', shortCircuit: true }
    return nextLoad(url, context)
  },
})
