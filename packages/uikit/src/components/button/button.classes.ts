import styles from './button.module.css'
import type { Intent, Size, Variant } from './@types/button.js'

export { buttonContract } from './button.contract.js'
export { styles as buttonStyles }

export interface ButtonClassOptions {
  /** @default 'filled' */
  variant?: Variant
  /** @default 'md' */
  size?: Size
  /** @default 'primary' */
  intent?: Intent
  /** @default false */
  fullWidth?: boolean
  /** Equal width and height, for a button that holds only an icon. */
  shape?: 'square' | 'round'
}

/**
 * The class attribute for a Button, for any framework: the plain
 * `infonomic-button*` hooks followed by the generated module classes.
 *
 * Importing this module loads the Button stylesheet.
 */
export function buttonClasses({
  variant = 'filled',
  size = 'md',
  intent = 'primary',
  fullWidth = false,
  shape,
}: ButtonClassOptions = {}): string {
  const classes = [
    'infonomic-button',
    `infonomic-button-${intent}`,
    `infonomic-button-${variant}`,
    `infonomic-button-${size}`,
    styles.button,
    styles[variant],
    styles[size],
    styles[intent],
  ]
  if (fullWidth) classes.push('infonomic-button-full-width', styles.fullWidth)
  if (shape != null) classes.push(`infonomic-button-${shape}`, styles[shape])
  return classes.join(' ')
}
