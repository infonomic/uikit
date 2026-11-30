import { createPartClasses } from '../../core/part-classes.js'
import { avatarContract } from './avatar.contract.js'
import styles from './avatar.module.css'

export { avatarContract, styles as avatarStyles }

const part = createPartClasses(avatarContract, styles)

/**
 * The class attribute for each Avatar part, for any framework: the plain
 * `infonomic-*` hook followed by the generated module class.
 *
 * Importing this module loads the Avatar stylesheet.
 */
export const avatarClasses = {
  root: part('root'),
  image: part('image'),
  fallback: part('fallback'),
  text: part('text'),
} as const

export type AvatarPart = keyof typeof avatarClasses
