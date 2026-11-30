import type { ComponentContract } from '../@types/contract.js'

export const checkboxContract = {
  name: 'Checkbox',
  module: 'components/inputs/checkbox.module.css',
  parts: {
    container: {
      plainClass: 'infonomic-checkbox-container',
      moduleClass: 'container',
    },
    component: {
      plainClass: 'infonomic-checkbox-component',
      moduleClass: 'component',
      modifiers: {
        layout: {
          reverse: 'infonomic-checkbox-reverse',
        },
      },
    },
    root: {
      plainClass: 'infonomic-checkbox',
      moduleClass: 'checkbox',
      modifiers: {
        size: {
          sm: 'infonomic-checkbox-sm',
          md: 'infonomic-checkbox-md',
          lg: 'infonomic-checkbox-lg',
        },
        variant: {
          outlined: 'infonomic-checkbox-outlined',
          filled: 'infonomic-checkbox-filled',
        },
        intent: {
          primary: 'infonomic-checkbox-primary',
          secondary: 'infonomic-checkbox-secondary',
          noeffect: 'infonomic-checkbox-noeffect',
          success: 'infonomic-checkbox-success',
          info: 'infonomic-checkbox-info',
          warning: 'infonomic-checkbox-warning',
          danger: 'infonomic-checkbox-danger',
        },
      },
      states: ['data-checked', 'data-disabled'],
    },
    indicator: {
      plainClass: 'infonomic-checkbox-indicator',
      moduleClass: 'indicator',
      states: ['data-checked', 'data-unchecked'],
    },
    icon: {
      plainClass: 'infonomic-checkbox-icon',
      moduleClass: 'icon',
    },
    label: {
      plainClass: 'infonomic-checkbox-label',
      themingVariables: ['--label-color'],
      moduleClass: 'label',
    },
    errorText: {
      description:
        'The validation message under the checkbox. An ErrorText with one more hook: it carries the ErrorText classes and this one, `infonomic-error-text infonomic-checkbox-error-text`. A hook only: the ErrorText classes style it.',
      composes: [{ component: 'ErrorText', part: 'root' }],
      plainClass: 'infonomic-checkbox-error-text',
    },
  },
} as const satisfies ComponentContract
