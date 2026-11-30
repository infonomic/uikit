import type { ComponentContract } from '../@types/contract.js'

export const checkboxGroupContract = {
  name: 'CheckboxGroup',
  module: 'components/inputs/checkbox-group.module.css',
  parts: {
    root: {
      description: 'Lays out a set of Checkboxes in a column.',
      plainClass: 'infonomic-checkbox-group',
      moduleClass: 'checkbox-group',
    },
  },
} as const satisfies ComponentContract
