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
      description: 'Places the popup against the trigger. Base UI `Select.Positioner`.',
      plainClass: 'infonomic-select-positioner',
      moduleClass: 'positioner',
    },
    popup: {
      description:
        'The surface that holds the list. Base UI `Select.Popup`. Its size class follows the trigger.',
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
      description: 'The list of options. Base UI `Select.List`.',
      plainClass: 'infonomic-select-list',
      moduleClass: 'list',
    },
    scrollArrow: {
      description:
        'The arrow at the top or bottom of a list too long to show whole. Base UI `Select.ScrollUpArrow` and `Select.ScrollDownArrow`.',
      plainClass: 'infonomic-select-scroll-arrow',
      moduleClass: 'scroll-arrow',
    },
    item: {
      description:
        'One option. Base UI `Select.Item`. Highlighted while it has `data-highlighted`.',
      plainClass: 'infonomic-select-item',
      moduleClass: 'select-item',
      states: ['data-disabled', 'data-highlighted'],
    },
    itemIndicator: {
      description: 'The check mark of the selected option. Base UI `Select.ItemIndicator`.',
      plainClass: 'infonomic-select-item-indicator',
      moduleClass: 'select-item-indicator',
    },
  },
} as const satisfies ComponentContract
