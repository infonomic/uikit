import styles from './modal.module.css'

export { modalContract } from './modal.contract.js'
export { styles as modalStyles }

/**
 * The class attribute for each Modal part, for any framework: the plain
 * `infonomic-modal-*` hook followed by the generated module class.
 *
 * Importing this module loads the Modal stylesheet.
 */
export const modalClasses = {
  backdrop: `infonomic-modal-backdrop ${styles.backdrop}`,
  wrapper: `infonomic-modal-wrapper ${styles['modal-wrapper']}`,
  container: `infonomic-modal-container ${styles['modal-container']}`,
  header: `infonomic-modal-header ${styles['modal-header']}`,
  content: `infonomic-modal-content ${styles['modal-content']}`,
  actions: `infonomic-modal-actions ${styles['modal-actions']}`,
} as const

export type ModalPart = keyof typeof modalClasses
