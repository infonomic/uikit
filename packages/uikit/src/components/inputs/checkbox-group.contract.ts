import type { ComponentContract } from '../@types/contract.js'

export const checkboxGroupContract = {
  name: 'CheckboxGroup',
  module: 'components/inputs/checkbox-group.module.css',
  parts: {
    root: {
      plainClass: 'infonomic-checkbox-group',
      moduleClass: 'checkbox-group',
    },
  },
} as const satisfies ComponentContract
