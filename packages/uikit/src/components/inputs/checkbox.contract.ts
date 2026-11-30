import type { ComponentContract } from '../@types/contract.js'

export const checkboxContract = {
  name: 'Checkbox',
  module: 'components/inputs/checkbox.module.css',
  parts: {
    container: {
      description: 'Wraps the checkbox row and the help or error text under it.',
      plainClass: 'infonomic-checkbox-container',
      moduleClass: 'container',
    },
    component: {
      description: 'The row: the box and its label. `reverse` puts the label first.',
      plainClass: 'infonomic-checkbox-component',
      moduleClass: 'component',
      modifiers: {
        layout: {
          reverse: 'infonomic-checkbox-reverse',
        },
      },
    },
    root: {
      description:
        'The box. Base UI `Checkbox.Root`, rendered as a button; in hand-written markup, a `<label>` for a hidden native input. Checked, unchecked and disabled are data attributes.',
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
      states: ['data-checked', 'data-indeterminate', 'data-disabled'],
    },
    indicator: {
      description:
        'Holds the check mark and shows it while checked. Base UI `Checkbox.Indicator`. While it has `data-indeterminate` it shows a dash instead, drawn by the stylesheet, so it must stay mounted in that state.',
      plainClass: 'infonomic-checkbox-indicator',
      moduleClass: 'indicator',
      states: ['data-checked', 'data-unchecked', 'data-indeterminate'],
    },
    icon: {
      description: 'The check mark.',
      plainClass: 'infonomic-checkbox-icon',
      moduleClass: 'icon',
    },
    label: {
      description:
        'The text label beside the box. Its size follows the size class on the box, so it must be a later sibling of the box, not a `<label>` wrapped around it.',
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
