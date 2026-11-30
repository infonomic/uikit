import { createPartClasses } from '../../core/part-classes.js'
import { inputPasswordContract } from './input-password.contract.js'
import styles from './input-password.module.css'

export { inputPasswordContract, styles as inputPasswordStyles }

const part = createPartClasses(inputPasswordContract, styles)

/**
 * The class attribute for each InputPassword part, for any framework: the plain
 * `infonomic-*` hook followed by the generated module class.
 *
 * Importing this module loads the InputPassword stylesheet.
 */
export const inputPasswordClasses = {
  toggle: part('toggle'),
} as const

export type InputPasswordPart = keyof typeof inputPasswordClasses
