import { createPartClasses } from '../../core/part-classes.js'
import { radioGroupContract } from './radio-group.contract.js'
import styles from './radio-group.module.css'
import type { Intent } from '../@types/shared.js'

export { radioGroupContract, styles as radioGroupStyles }

export interface RadioGroupClassOptions {
  /** @default 'column' */
  direction?: 'row' | 'column' | undefined
}

export interface RadioGroupItemClassOptions {
  /** @default 'primary' */
  intent?: Intent | undefined
}

const part = createPartClasses(radioGroupContract, styles)

/**
 * The class attribute for each RadioGroup part, for any framework: the plain
 * `infonomic-radio-group*` hooks followed by the generated module classes.
 *
 * Importing this module loads the RadioGroup stylesheet.
 */
export const radioGroupClasses = {
  root: ({ direction = 'column' }: RadioGroupClassOptions = {}): string =>
    part('root', { direction }),
  itemContainer: part('itemContainer'),
  item: ({ intent = 'primary' }: RadioGroupItemClassOptions = {}): string =>
    part('item', { intent }),
  indicator: part('indicator'),
  label: part('label'),
} as const

export type RadioGroupPart = keyof typeof radioGroupClasses
