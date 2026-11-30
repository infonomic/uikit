/**
 * Packs the kit and type-checks a consumer of the framework-neutral entries
 * that has nothing else installed: no React, no `@types/react`. The consumer
 * uses Node's own module resolution and `skipLibCheck: false`, so a helper
 * whose declarations reach a React type fails here, where a bundler-resolved
 * consumer with `skipLibCheck` would quietly get `any`.
 *
 * Needs a build. Runs offline: nothing is installed, the tarball is unpacked
 * into a temporary `node_modules`.
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { test } from 'node:test'

const root = resolve(import.meta.dirname, '..')
const buildCheck = { skip: process.env.CSS_BUILD_CHECK !== '1' }

const consumer = `
import { badgeClasses } from '@infonomic/uikit/classes/badge'
import { buttonClasses, buttonContract, type buttonStyles } from '@infonomic/uikit/classes/button'
import { type ModalPart, modalClasses } from '@infonomic/uikit/classes/modal'
import { selectClasses, type selectStyles } from '@infonomic/uikit/classes/select'
import { textAreaClasses } from '@infonomic/uikit/classes/text-area'

type IsAny<T> = 0 extends 1 & T ? true : false
type Assert<T extends true> = T
type Not<T extends boolean> = T extends true ? false : true

export type Typed = [
  Assert<Not<IsAny<typeof buttonStyles>>>,
  Assert<Not<IsAny<typeof selectStyles>>>,
  Assert<Not<IsAny<Parameters<typeof textAreaClasses>[0]>>>,
  Assert<Not<IsAny<Parameters<typeof badgeClasses>[0]>>>,
  Assert<'popup-sm' extends keyof typeof selectStyles ? true : false>,
  Assert<'not-a-class' extends keyof typeof selectStyles ? false : true>,
]

export const strings: string[] = [
  badgeClasses(),
  badgeClasses({ intent: 'danger' }),
  buttonClasses({ intent: 'danger', variant: 'outlined', size: 'lg', fullWidth: true }),
  modalClasses.backdrop,
  selectClasses.list,
  selectClasses.popup({ size: 'sm' }),
  textAreaClasses({ variant: 'filled', intent: 'success', error: true }),
]
export const part: ModalPart = 'backdrop'
export const hook: 'infonomic-button' = buttonContract.parts.root.plainClass

// @ts-expect-error not an intent
badgeClasses({ intent: 'nope' })
// @ts-expect-error the module key is not the public value
selectClasses.popup({ size: 'popup-sm' })
// @ts-expect-error not a variant
textAreaClasses({ variant: 'gradient' })
// @ts-expect-error not an intent
textAreaClasses({ intent: 'nope' })
`

test(
  'a consumer without React type-checks every classes entry from the tarball',
  buildCheck,
  () => {
    const dir = mkdtempSync(join(tmpdir(), 'uikit-consumer-'))
    try {
      const run = (command, args, cwd) =>
        execFileSync(command, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
      run('pnpm', ['pack', '--pack-destination', dir], root)
      const [tarball] = readdirSync(dir).filter((name) => name.endsWith('.tgz'))
      const installed = join(dir, 'node_modules/@infonomic/uikit')
      mkdirSync(installed, { recursive: true })
      run('tar', ['-xzf', join(dir, tarball), '-C', installed, '--strip-components=1'], dir)

      // Every entry is imported, so one added later is checked without a change here.
      const entries = readdirSync(join(installed, 'dist/classes'))
        .filter((name) => name.endsWith('.js'))
        .map((name) => name.slice(0, -3))
      assert.ok(entries.length >= 5)
      const all = entries
        .map((name, i) => `export * as entry${i} from '@infonomic/uikit/classes/${name}'`)
        .join('\n')
      writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'consumer', type: 'module' }))
      writeFileSync(join(dir, 'consumer.ts'), consumer)
      writeFileSync(join(dir, 'entries.ts'), `${all}\n`)
      writeFileSync(
        join(dir, 'tsconfig.json'),
        JSON.stringify({
          compilerOptions: {
            target: 'es2023',
            lib: ['es2023'],
            module: 'nodenext',
            moduleResolution: 'nodenext',
            strict: true,
            exactOptionalPropertyTypes: true,
            skipLibCheck: false,
            noEmit: true,
            types: [],
          },
          include: ['consumer.ts', 'entries.ts'],
        })
      )
      try {
        run(resolve(root, 'node_modules/.bin/tsc'), ['-p', dir], dir)
      } catch (error) {
        assert.fail(`the consumer does not type-check:\n${error.stdout}${error.stderr}`)
      }
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }
)
