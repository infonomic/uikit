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
      plainClass: 'infonomic-input-wrapper',
      moduleClass: 'input-wrapper',
    },
    container: {
      plainClass: 'infonomic-input-container',
      moduleClass: 'input-container',
    },
    root: {
      plainClass: 'infonomic-input',
      themingVariables: ['--input-variant-underlined'],
      moduleClass: 'input',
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
        adornment: {
          'start-adornment-padding': 'infonomic-input-start-adornment-padding',
          'end-adornment-padding': 'infonomic-input-end-adornment-padding',
        },
      },
    },
    label: {
      plainClass: 'infonomic-input-label',
      themingVariables: ['--label-color'],
      moduleClass: 'label',
    },
    helpText: {
      plainClass: 'infonomic-input-help-text',
      themingVariables: ['--help-text-color'],
      moduleClass: 'help-text',
    },
    startAdornment: {
      plainClass: 'infonomic-input-start-adornment',
      moduleClass: 'start-adornment',
      modifiers: { variant },
      themingVariables: ['--input-variant-underlined'],
    },
    endAdornment: {
      plainClass: 'infonomic-input-end-adornment',
      moduleClass: 'end-adornment',
      modifiers: { variant },
      themingVariables: ['--input-variant-underlined'],
    },
  },
} as const satisfies ComponentContract
