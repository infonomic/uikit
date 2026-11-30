import { createPartClasses } from '../../core/part-classes.js'
import { controlButtonsContract } from './control-buttons.contract.js'
import styles from './control-buttons.module.css'
import type { Size } from './@types/button.js'

export { controlButtonsContract, styles as controlButtonsStyles }

export interface ControlButtonClassOptions {
  /** @default 'md' */
  size?: Size | undefined
}

export interface DirectionalButtonClassOptions extends ControlButtonClassOptions {
  /** Which way the arrow points. Left out, it points up. */
  direction?: 'up' | 'down' | 'left' | 'right' | undefined
}

const part = createPartClasses(controlButtonsContract, styles)

/**
 * The class attribute for the play, stop and directional buttons and the icon
 * inside them, for any framework. The SVG markup stays with the adapter.
 *
 * Importing this module loads the control buttons stylesheet.
 */
export const controlButtonsClasses = {
  stop: ({ size = 'md' }: ControlButtonClassOptions = {}): string => part('stop', { size }),
  play: ({ size = 'md' }: ControlButtonClassOptions = {}): string => part('play', { size }),
  directional: ({ size = 'md', direction }: DirectionalButtonClassOptions = {}): string =>
    part('directional', { direction, size }),
  icon: part('icon'),
} as const

export type ControlButtonsPart = keyof typeof controlButtonsClasses
