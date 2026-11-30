import type { ComponentContract } from '../@types/contract.js'

export const chipContract = {
  name: 'Chip',
  module: 'components/chips/chip.module.css',
  parts: {
    root: {
      description:
        'The chip itself: a `<button>`, or another element given the button role. The variant class sets its form, and a selected chip is the filled one.',
      plainClass: 'infonomic-chip',
      moduleClass: 'chip',
      // Disabled is the native attribute or, on an element that has none, `data-disabled`.
      states: ['data-disabled'],
      modifiers: {
        size: {
          xs: 'infonomic-chip-xs',
          sm: 'infonomic-chip-sm',
          md: 'infonomic-chip-md',
          lg: 'infonomic-chip-lg',
          xl: 'infonomic-chip-xl',
        },
        variant: {
          filled: 'infonomic-chip-filled',
          'filled-weak': 'infonomic-chip-filled-weak',
          outlined: 'infonomic-chip-outlined',
          text: 'infonomic-chip-text',
        },
        intent: {
          primary: 'infonomic-chip-primary',
          secondary: 'infonomic-chip-secondary',
          noeffect: 'infonomic-chip-noeffect',
          success: 'infonomic-chip-success',
          info: 'infonomic-chip-info',
          warning: 'infonomic-chip-warning',
          danger: 'infonomic-chip-danger',
        },
      },
    },
    label: {
      description: 'The text of the chip.',
      plainClass: 'infonomic-chip-label',
      moduleClass: 'label',
    },
    icon: {
      description: 'An icon inside the chip: the check of a selected chip, or the close icon.',
      plainClass: 'infonomic-chip-icon',
      moduleClass: 'icon',
    },
    iconWrapper: {
      description: 'Holds a leading or trailing icon.',
      plainClass: 'infonomic-chip-icon-wrapper',
      moduleClass: 'iconWrapper',
    },
    closeIcon: {
      description: 'The icon of the remove button on a removable chip. Used with the `icon` class.',
      plainClass: 'infonomic-chip-close-icon',
      moduleClass: 'close-icon',
    },
  },
} as const satisfies ComponentContract
