import { createPartClasses } from '../../core/part-classes.js'
import { tooltipContract } from './tooltip.contract.js'
import styles from './tooltip.module.css'

export { styles as tooltipStyles, tooltipContract }

const part = createPartClasses(tooltipContract, styles)

/**
 * The class attribute for each Tooltip part, for any framework: the plain
 * `infonomic-*` hook followed by the generated module class.
 *
 * Importing this module loads the Tooltip stylesheet.
 */
export const tooltipClasses = {
  positioner: part('positioner'),
  root: part('root'),
  arrow: part('arrow'),
  arrowFill: part('arrowFill'),
  arrowOuterStroke: part('arrowOuterStroke'),
  arrowInnerStroke: part('arrowInnerStroke'),
} as const

export type TooltipPart = keyof typeof tooltipClasses
