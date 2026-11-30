import type { ComponentContract } from '../@types/contract.js'

export const radioGroupContract = {
  name: 'RadioGroup',
  module: 'components/inputs/radio-group.module.css',
  parts: {
    column: {
      plainClass: 'infonomic-radio-group-column',
      moduleClass: 'column',
    },
    row: {
      plainClass: 'infonomic-radio-group-row',
      moduleClass: 'row',
    },
    itemContainer: {
      plainClass: 'infonomic-radio-group-item-container',
      moduleClass: 'item-container',
    },
    item: {
      plainClass: 'infonomic-radio-group-item',
      moduleClass: 'item',
      modifiers: {
        intent: {
          primary: 'infonomic-radio-group-primary',
          secondary: 'infonomic-radio-group-secondary',
          noeffect: 'infonomic-radio-group-noeffect',
          success: 'infonomic-radio-group-success',
          info: 'infonomic-radio-group-info',
          warning: 'infonomic-radio-group-warning',
          danger: 'infonomic-radio-group-danger',
        },
      },
      states: ['data-disabled'],
    },
    indicator: {
      plainClass: 'infonomic-radio-group-indicator',
      moduleClass: 'indicator',
      states: ['data-checked', 'data-unchecked'],
    },
    label: {
      plainClass: 'infonomic-radio-group-label',
      moduleClass: 'label',
    },
  },
} as const satisfies ComponentContract
