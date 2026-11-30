import type { ComponentContract } from '../@types/contract.js'

export const errorTextContract = {
  name: 'ErrorText',
  module: 'components/inputs/error-text.module.css',
  parts: {
    root: {
      description: 'A validation message under a field, in the danger colour. A `<p>`.',
      plainClass: 'infonomic-error-text',
      moduleClass: 'text',
      modifiers: {
        size: {
          sm: 'infonomic-error-text-sm',
          md: 'infonomic-error-text-md',
          lg: 'infonomic-error-text-lg',
        },
      },
    },
  },
} as const satisfies ComponentContract
