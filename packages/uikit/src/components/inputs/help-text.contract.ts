import type { ComponentContract } from '../@types/contract.js'

export const helpTextContract = {
  name: 'HelpText',
  module: 'components/inputs/help-text.module.css',
  parts: {
    root: {
      description: 'A hint under a field, in the muted colour. A `<p>`.',
      plainClass: 'infonomic-help-text',
      themingVariables: ['--help-text-color'],
      moduleClass: 'text',
      modifiers: {
        size: {
          sm: 'infonomic-help-text-sm',
          md: 'infonomic-help-text-md',
          lg: 'infonomic-help-text-lg',
        },
      },
    },
  },
} as const satisfies ComponentContract
