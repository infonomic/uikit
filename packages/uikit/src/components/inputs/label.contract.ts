import type { ComponentContract } from '../@types/contract.js'

export const labelContract = {
  name: 'Label',
  module: 'components/inputs/label.module.css',
  parts: {
    root: {
      plainClass: 'infonomic-label',
      themingVariables: ['--label-color'],
      moduleClass: 'label',
      modifiers: {
        size: {
          sm: 'infonomic-label-sm',
          md: 'infonomic-label-md',
          lg: 'infonomic-label-lg',
        },
      },
    },
    required: {
      plainClass: 'infonomic-label-required',
      moduleClass: 'required',
    },
  },
} as const satisfies ComponentContract
