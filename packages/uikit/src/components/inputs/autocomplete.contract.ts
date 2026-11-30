import type { ComponentContract } from '../@types/contract.js'

export const autocompleteContract = {
  name: 'Autocomplete',
  module: 'components/inputs/autocomplete.module.css',
  parts: {
    wrapper: {
      plainClass: 'infonomic-autocomplete-wrapper',
      moduleClass: 'autocomplete-wrapper',
    },
    input: {
      plainClass: 'infonomic-autocomplete-input',
      themingVariables: ['--input-variant-underlined'],
      moduleClass: 'input',
      // Disabled is the native attribute or, on an element that has none, `data-disabled`.
      states: ['data-disabled'],
      modifiers: {
        size: {
          sm: 'infonomic-autocomplete-input-sm',
          md: 'infonomic-autocomplete-input-md',
          lg: 'infonomic-autocomplete-input-lg',
        },
        variant: {
          outlined: 'infonomic-autocomplete-input-outlined',
          underlined: 'infonomic-autocomplete-input-underlined',
          filled: 'infonomic-autocomplete-input-filled',
        },
        state: {
          error: 'infonomic-autocomplete-input-error',
        },
        intent: {
          primary: 'infonomic-autocomplete-input-primary',
          secondary: 'infonomic-autocomplete-input-secondary',
          noeffect: 'infonomic-autocomplete-input-noeffect',
          success: 'infonomic-autocomplete-input-success',
          info: 'infonomic-autocomplete-input-info',
          warning: 'infonomic-autocomplete-input-warning',
          danger: 'infonomic-autocomplete-input-danger',
        },
      },
    },
    positioner: {
      plainClass: 'infonomic-autocomplete-positioner',
      moduleClass: 'positioner',
    },
    popup: {
      plainClass: 'infonomic-autocomplete-popup',
      moduleClass: 'popup',
      modifiers: {
        popupSize: {
          'popup-sm': 'infonomic-autocomplete-popup-sm',
          'popup-md': 'infonomic-autocomplete-popup-md',
          'popup-lg': 'infonomic-autocomplete-popup-lg',
        },
      },
      suppliedVariables: ['--anchor-width', '--available-height', '--available-width'],
    },
    list: {
      plainClass: 'infonomic-autocomplete-list',
      moduleClass: 'list',
      states: ['data-empty'],
      suppliedVariables: ['--available-height'],
    },
    item: {
      plainClass: 'infonomic-autocomplete-item',
      moduleClass: 'autocomplete-item',
      states: ['data-disabled', 'data-highlighted'],
    },
    groupLabel: {
      plainClass: 'infonomic-autocomplete-group-label',
      moduleClass: 'group-label',
    },
    separator: {
      plainClass: 'infonomic-autocomplete-separator',
      moduleClass: 'separator',
    },
    empty: {
      plainClass: 'infonomic-autocomplete-empty',
      moduleClass: 'empty',
    },
  },
} as const satisfies ComponentContract
