import type { ComponentContract } from '../@types/contract.js'

export const labelContract = {
  name: 'Label',
  module: 'components/inputs/label.module.css',
  parts: {
    root: {
      description:
        'A field label: a native `<label>`. A size class follows the size of the field; without one it inherits its font size.',
      plainClass: 'infonomic-label',
      themingVariables: ['--label-color'],
      moduleClass: 'label',
      modifiers: {
        size: {
          sm: 'infonomic-label-sm',
          md: 'infonomic-label-md',
          lg: 'infonomic-label-lg',
        },
      },
    },
    required: {
      description: 'The asterisk after the label of a required field.',
      plainClass: 'infonomic-label-required',
      moduleClass: 'required',
    },
  },
} as const satisfies ComponentContract
