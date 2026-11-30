import type { ComponentContract } from '../@types/contract.js'

export const autocompleteContract = {
  name: 'Autocomplete',
  module: 'components/inputs/autocomplete.module.css',
  parts: {
    wrapper: {
      description: 'Wraps the label, the input and the help or error text.',
      plainClass: 'infonomic-autocomplete-wrapper',
      moduleClass: 'autocomplete-wrapper',
    },
    input: {
      description:
        'The text field. Base UI `Autocomplete.Input`. Variant, size, intent and error are classes, as on Input.',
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
      description: 'Places the popup against the input. Base UI `Autocomplete.Positioner`.',
      plainClass: 'infonomic-autocomplete-positioner',
      moduleClass: 'positioner',
    },
    popup: {
      description:
        'The surface that lists the suggestions. Base UI `Autocomplete.Popup`. Its size class follows the input.',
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
      description: 'The list of suggestions. Base UI `Autocomplete.List`.',
      plainClass: 'infonomic-autocomplete-list',
      moduleClass: 'list',
      states: ['data-empty'],
      suppliedVariables: ['--available-height'],
    },
    item: {
      description:
        'One suggestion. Base UI `Autocomplete.Item`. Highlighted while it has `data-highlighted`.',
      plainClass: 'infonomic-autocomplete-item',
      moduleClass: 'autocomplete-item',
      states: ['data-disabled', 'data-highlighted'],
    },
    groupLabel: {
      description: 'The heading of a group of suggestions. Base UI `Autocomplete.GroupLabel`.',
      plainClass: 'infonomic-autocomplete-group-label',
      moduleClass: 'group-label',
    },
    separator: {
      description: 'A line between groups. Base UI `Autocomplete.Separator`.',
      plainClass: 'infonomic-autocomplete-separator',
      moduleClass: 'separator',
    },
    empty: {
      description: 'The message shown when nothing matches. Base UI `Autocomplete.Empty`.',
      plainClass: 'infonomic-autocomplete-empty',
      moduleClass: 'empty',
    },
  },
} as const satisfies ComponentContract
