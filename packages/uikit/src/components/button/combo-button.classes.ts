import { createPartClasses } from '../../core/part-classes.js'
import { comboButtonContract } from './combo-button.contract.js'
import styles from './combo-button.module.css'
import type { Intent } from './@types/button.js'

export { comboButtonContract, styles as comboButtonStyles }

const part = createPartClasses(comboButtonContract, styles)

/**
 * The class attribute for each ComboButton part, for any framework: the plain
 * `infonomic-*` hook followed by the generated module class.
 *
 * Importing this module loads the ComboButton stylesheet.
 */
export const comboButtonClasses = {
  wrapper: part('wrapper'),
  button: part('button'),
  trigger: part('trigger'),
  options: part('options'),
  optionsItem: part('optionsItem'),
  optionsItemIcon: part('optionsItemIcon'),
  optionsItemLabel: part('optionsItemLabel'),
} as const

export type ComboButtonPart = keyof typeof comboButtonClasses

export interface ComboButtonVariableOptions {
  /** The intent given to the button. @default 'primary' */
  intent?: Intent | undefined
}

/**
 * The CSS variable that gives the wrapper's focus ring the intent's colour,
 * to set as inline style on the wrapper.
 */
export function comboButtonVariables({
  intent = 'primary',
}: ComboButtonVariableOptions = {}): Record<string, string> {
  return { '--ring-color': `var(--ring-${intent})` }
}
