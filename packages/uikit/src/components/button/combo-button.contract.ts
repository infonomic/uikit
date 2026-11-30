import type { ComponentContract } from '../@types/contract.js'

export const comboButtonContract = {
  name: 'ComboButton',
  module: 'components/button/combo-button.module.css',
  parts: {
    wrapper: {
      plainClass: 'infonomic-combo-button-wrapper',
      moduleClass: 'combo-button-wrapper',
      states: ['data-popup-open'],
    },
    button: {
      plainClass: 'infonomic-combo-button-button',
      moduleClass: 'combo-button-button',
    },
    trigger: {
      plainClass: 'infonomic-combo-button-trigger',
      moduleClass: 'combo-button-trigger',
    },
    options: {
      plainClass: 'infonomic-combo-button-options',
      moduleClass: 'combo-button-options',
    },
    optionsItem: {
      plainClass: 'infonomic-combo-button-options-item',
      moduleClass: 'combo-button-options-item',
    },
    optionsItemIcon: {
      plainClass: 'infonomic-combo-button-options-item-icon',
      moduleClass: 'combo-button-options-item-icon',
    },
    optionsItemLabel: {
      plainClass: 'infonomic-combo-button-options-item-label',
      moduleClass: 'combo-button-options-item-label',
    },
  },
} as const satisfies ComponentContract
