import { createPartClasses } from '../../core/part-classes.js'
import { containerContract } from './container.contract.js'
import styles from './container.module.css'

export { containerContract, styles as containerStyles }

const part = createPartClasses(containerContract, styles)

/**
 * The class attribute for each Container part, for any framework: the plain
 * `infonomic-*` hook followed by the generated module class.
 *
 * Importing this module loads the Container stylesheet.
 */
export const containerClasses = {
  root: part('root'),
} as const

export type ContainerPart = keyof typeof containerClasses
