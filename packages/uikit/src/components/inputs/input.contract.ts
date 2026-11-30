import type { ComponentContract } from '../@types/contract.js'

/** Shared by the input and its adornments. */
const variant = {
  outlined: 'infonomic-input-outlined',
  underlined: 'infonomic-input-underlined',
  filled: 'infonomic-input-filled',
} as const

export const inputContract = {
  name: 'Input',
  module: 'components/inputs/input.module.css',
  parts: {
    wrapper: {
      description: 'Wraps the label, the field and the help or error text.',
      plainClass: 'infonomic-input-wrapper',
      moduleClass: 'input-wrapper',
    },
    container: {
      description: 'Holds the field and its adornments, and positions the adornments over it.',
      plainClass: 'infonomic-input-container',
      moduleClass: 'input-container',
    },
    root: {
      description:
        'The field: a native `<input>`. Variant, size, intent and error are classes; the adornment classes inset the text.',
      plainClass: 'infonomic-input',
      themingVariables: ['--input-variant-underlined'],
      moduleClass: 'input',
      // Disabled is the native attribute or, on an element that has none, `data-disabled`.
      states: ['data-disabled'],
      modifiers: {
        size: {
          sm: 'infonomic-input-sm',
          md: 'infonomic-input-md',
          lg: 'infonomic-input-lg',
        },
        variant,
        state: {
          error: 'infonomic-input-error',
        },
        intent: {
          primary: 'infonomic-input-primary',
          secondary: 'infonomic-input-secondary',
          noeffect: 'infonomic-input-noeffect',
          success: 'infonomic-input-success',
          info: 'infonomic-input-info',
          warning: 'infonomic-input-warning',
          danger: 'infonomic-input-danger',
        },
        // Two options, because an input can have an adornment at each end.
        startAdornmentPadding: {
          'start-adornment-padding': 'infonomic-input-start-adornment-padding',
        },
        endAdornmentPadding: {
          'end-adornment-padding': 'infonomic-input-end-adornment-padding',
        },
      },
    },
    label: {
      description:
        'The field label. A Label with one more hook: it carries the Label classes and this one, `infonomic-label infonomic-input-label`. The Label classes set its size.',
      composes: [{ component: 'Label', part: 'root' }],
      plainClass: 'infonomic-input-label',
      themingVariables: ['--label-color'],
      moduleClass: 'label',
    },
    helpText: {
      description:
        'The hint under the field. A HelpText with one more hook: it carries the HelpText classes and this one, `infonomic-help-text infonomic-input-help-text`. The HelpText classes set its size.',
      composes: [{ component: 'HelpText', part: 'root' }],
      plainClass: 'infonomic-input-help-text',
      themingVariables: ['--help-text-color'],
      moduleClass: 'help-text',
    },
    startAdornment: {
      description:
        'The slot for an adornment at the start of the field. Its variant class matches the field.',
      plainClass: 'infonomic-input-start-adornment',
      moduleClass: 'start-adornment',
      modifiers: { variant },
      themingVariables: ['--input-variant-underlined'],
    },
    endAdornment: {
      description:
        'The slot for an adornment at the end of the field. Its variant class matches the field.',
      plainClass: 'infonomic-input-end-adornment',
      moduleClass: 'end-adornment',
      modifiers: { variant },
      themingVariables: ['--input-variant-underlined'],
    },
  },
} as const satisfies ComponentContract
