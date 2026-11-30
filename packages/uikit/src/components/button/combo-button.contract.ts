import type { ComponentContract } from '../@types/contract.js'

export const comboButtonContract = {
  name: 'ComboButton',
  module: 'components/button/combo-button.module.css',
  parts: {
    wrapper: {
      plainClass: 'infonomic-combo-button-wrapper',
      moduleClass: 'combo-button-wrapper',
      descendantStates: [{ state: 'data-popup-open', part: 'trigger' }],
    },
    button: {
      plainClass: 'infonomic-combo-button-button',
      moduleClass: 'combo-button-button',
    },
    trigger: {
      description:
        'Opens the menu. Base UI `Menu.Trigger`, which sets `data-popup-open` on it while the menu is open; the wrapper reads that to keep its ring.',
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
