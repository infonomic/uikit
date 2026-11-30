import type { ComponentContract } from '../@types/contract.js'

export const helpTextContract = {
  name: 'HelpText',
  module: 'components/inputs/help-text.module.css',
  parts: {
    root: {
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
