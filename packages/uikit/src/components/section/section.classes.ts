import { createPartClasses } from '../../core/part-classes.js'
import { sectionContract } from './section.contract.js'
import styles from './section.module.css'

export { sectionContract, styles as sectionStyles }

const part = createPartClasses(sectionContract, styles)

/**
 * The class attribute for each Section part, for any framework: the plain
 * `infonomic-*` hook followed by the generated module class.
 *
 * Importing this module loads the Section stylesheet.
 */
export const sectionClasses = {
  root: part('root'),
} as const

export type SectionPart = keyof typeof sectionClasses
