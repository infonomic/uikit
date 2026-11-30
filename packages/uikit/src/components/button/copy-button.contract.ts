import type { ComponentContract } from '../@types/contract.js'

export const copyButtonContract = {
  name: 'CopyButton',
  module: 'components/button/copy-button.module.css',
  parts: {
    container: {
      plainClass: 'infonomic-copy-button-container',
      moduleClass: 'copy-button-container',
    },
    root: {
      plainClass: 'infonomic-copy-button',
      moduleClass: 'copy-button',
      modifiers: {
        size: {
          xs: 'infonomic-copy-button-xs',
          sm: 'infonomic-copy-button-sm',
          md: 'infonomic-copy-button-md',
          lg: 'infonomic-copy-button-lg',
          xl: 'infonomic-copy-button-xl',
        },
      },
    },
  },
} as const satisfies ComponentContract
