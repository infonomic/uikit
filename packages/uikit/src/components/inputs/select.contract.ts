import type { ComponentContract } from '../@types/contract.js'

export const selectContract = {
  name: 'Select',
  module: 'components/inputs/select.module.css',
  parts: {
    container: {
      description: 'Wraps the trigger and the help text. The trigger itself is a Button.',
      plainClass: 'infonomic-select-container',
    },
    positioner: {
      plainClass: 'infonomic-select-positioner',
      moduleClass: 'positioner',
    },
    popup: {
      plainClass: 'infonomic-select-popup',
      moduleClass: 'popup',
      modifiers: {
        size: {
          'popup-xs': 'infonomic-select-popup-xs',
          'popup-sm': 'infonomic-select-popup-sm',
          'popup-md': 'infonomic-select-popup-md',
          'popup-lg': 'infonomic-select-popup-lg',
          'popup-xl': 'infonomic-select-popup-xl',
        },
      },
    },
    list: {
      plainClass: 'infonomic-select-list',
      moduleClass: 'list',
    },
    scrollArrow: {
      plainClass: 'infonomic-select-scroll-arrow',
      moduleClass: 'scroll-arrow',
    },
    item: {
      plainClass: 'infonomic-select-item',
      moduleClass: 'select-item',
      states: ['data-disabled', 'data-highlighted'],
    },
    itemIndicator: {
      plainClass: 'infonomic-select-item-indicator',
      moduleClass: 'select-item-indicator',
    },
  },
} as const satisfies ComponentContract
