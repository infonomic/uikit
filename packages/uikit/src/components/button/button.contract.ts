import type { ComponentContract } from '../@types/contract.js'

export const buttonContract = {
  name: 'Button',
  module: 'components/button/button.module.css',
  parts: {
    root: {
      description:
        'The button itself: a native `<button>`, or an `<a>` styled as one. Disabled state is the native `disabled` attribute.',
      plainClass: 'infonomic-button',
      moduleClass: 'button',
      // Disabled is the native attribute or, on an element that has none, `data-disabled`.
      states: ['data-disabled'],
      modifiers: {
        intent: {
          primary: 'infonomic-button-primary',
          secondary: 'infonomic-button-secondary',
          noeffect: 'infonomic-button-noeffect',
          success: 'infonomic-button-success',
          info: 'infonomic-button-info',
          warning: 'infonomic-button-warning',
          danger: 'infonomic-button-danger',
        },
        variant: {
          filled: 'infonomic-button-filled',
          'filled-weak': 'infonomic-button-filled-weak',
          outlined: 'infonomic-button-outlined',
          gradient: 'infonomic-button-gradient',
          text: 'infonomic-button-text',
        },
        size: {
          xs: 'infonomic-button-xs',
          sm: 'infonomic-button-sm',
          md: 'infonomic-button-md',
          lg: 'infonomic-button-lg',
          xl: 'infonomic-button-xl',
        },
        shape: {
          square: 'infonomic-button-square',
          round: 'infonomic-button-round',
        },
        fullWidth: {
          fullWidth: 'infonomic-button-full-width',
        },
      },
    },
  },
} as const satisfies ComponentContract
