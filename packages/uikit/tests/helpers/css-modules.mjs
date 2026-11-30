import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

import postcss from 'postcss'

export const root = resolve(import.meta.dirname, '../..')
export const src = resolve(root, 'src')

export const files = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(dir, entry.name)
    return entry.isDirectory() ? files(path) : [path]
  })

export const parse = (file) => postcss.parse(readFileSync(file, 'utf8'), { from: file })

// Fresh expressions on every use: a shared /g regex keeps `lastIndex` between
// `.test()` calls and would answer differently for the same selector.
const globalWrapper = () => /:global\(((?:[^()]|\([^()]*\))*)\)/g
const className = () => /\.([A-Za-z_][\w-]*)/g

/** True when the selector names a module class, i.e. a class outside `:global()`. */
export const isModuleSelector = (selector) =>
  className().test(selector.replace(globalWrapper(), ''))

/** Style rules of a sheet, excluding keyframe steps. */
export function styleRules(sheet) {
  const rules = []
  sheet.walkRules((rule) => {
    if (rule.parent.type === 'atrule' && /keyframes$/.test(rule.parent.name)) return
    rules.push(rule)
  })
  return rules
}

/** The exported contract object of a `*.contract.ts` file. */
export async function loadContract(file) {
  const exported = await import(pathToFileURL(file).href)
  return Object.values(exported).find((value) => value?.parts && value?.module)
}

export const contractFiles = () => files(src).filter((f) => f.endsWith('.contract.ts'))

/**
 * What a contract says about its classes:
 *   plainOf    module class key -> plain class
 *   partOf     plain class -> part name
 *   rootOf     plain class -> the plain class of the part it belongs to
 */
export function classIndex(contract) {
  const plainOf = new Map()
  const partOf = new Map()
  const rootOf = new Map()
  for (const [partName, part] of Object.entries(contract.parts)) {
    plainOf.set(part.moduleClass, part.plainClass)
    partOf.set(part.plainClass, partName)
    rootOf.set(part.plainClass, part.plainClass)
    for (const option of Object.values(part.modifiers ?? {}))
      for (const [moduleClass, plainClass] of Object.entries(option)) {
        plainOf.set(moduleClass, plainClass)
        partOf.set(plainClass, partName)
        rootOf.set(plainClass, part.plainClass)
      }
  }
  return { plainOf, partOf, rootOf }
}

const COMPOUND_SPLIT = /(\s*[>+~]\s*|\s+)/
const simpleSelectors = (compound) =>
  compound.match(/\.[\w-]+|\[[^\]]*\]|::?[\w-]+(?:\((?:[^()]|\([^()]*\))*\))?|[\w-]+|\*|&/g) ?? []

/**
 * A selector in a form two equivalent selectors share: `:global()` unwrapped,
 * whitespace normalised, classes sorted within each compound, and a part's own
 * class dropped where the compound also names one of that part's modifiers
 * (`.infonomic-button.infonomic-button-square` and `.infonomic-button-square`
 * are the same hook: the modifier is only used on its part).
 */
export function canonical(selector, { rootOf }) {
  return selector
    .replace(globalWrapper(), '$1')
    .trim()
    .split(COMPOUND_SPLIT)
    .map((piece) => {
      if (COMPOUND_SPLIT.test(piece) || piece === '')
        return piece.trim() === '' ? ' ' : piece.trim()
      const simple = simpleSelectors(piece)
      let classes = simple.filter((s) => s.startsWith('.')).map((s) => s.slice(1))
      const rest = simple.filter((s) => !s.startsWith('.'))
      const roots = new Set(classes.filter((c) => rootOf.get(c) === c))
      const hasModifierOf = (rootClass) =>
        classes.some((c) => c !== rootClass && rootOf.get(c) === rootClass)
      classes = classes.filter((c) => !(roots.has(c) && hasModifierOf(c))).sort()
      return [...classes.map((c) => `.${c}`), ...rest].join('')
    })
    .join('')
}

/**
 * The plain-class selector a module selector should be paired with: every
 * module class replaced by the plain class the contract gives it. Returns the
 * unmapped class names instead when the contract does not cover one.
 */
export function expectedPlain(selector, { plainOf }) {
  const unmapped = []
  const outside = []
  // Keep `:global()` groups as they are; translate only what is outside them.
  const kept = selector.replace(globalWrapper(), (match) => {
    outside.push(match)
    return `@@${outside.length - 1}@@`
  })
  const translated = kept.replace(className(), (match, name) => {
    if (plainOf.has(name)) return `.${plainOf.get(name)}`
    unmapped.push(name)
    return match
  })
  const restored = translated.replace(/@@(\d+)@@/g, (_, i) => outside[Number(i)])
  return { selector: restored, unmapped }
}

/**
 * Module selectors of a sheet that have no equivalent plain-class selector in
 * the same rule, as `{ line, selector, reason }`.
 */
export function plainClassGaps(sheet, contract) {
  const index = classIndex(contract)
  const gaps = []
  for (const rule of styleRules(sheet)) {
    const plain = new Set(
      rule.selectors.filter((s) => !isModuleSelector(s)).map((s) => canonical(s, index))
    )
    for (const selector of rule.selectors.filter(isModuleSelector)) {
      const expected = expectedPlain(selector, index)
      const line = rule.source?.start?.line
      if (expected.unmapped.length > 0)
        gaps.push({
          line,
          selector,
          reason: `no plain class documented for .${expected.unmapped.join(', .')}`,
        })
      else if (!plain.has(canonical(expected.selector, index)))
        gaps.push({ line, selector, reason: `expected ${expected.selector} in the same rule` })
    }
  }
  return gaps
}
