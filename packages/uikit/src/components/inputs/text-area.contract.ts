import type { ComponentContract } from '../@types/contract.js'

export const textAreaContract = {
  name: 'TextArea',
  module: 'components/inputs/text-area.module.css',
  parts: {
    root: {
      description:
        'A `<textarea>`. It is an Input with a few adjustments, so it carries the Input classes for the same variant and intent beside its own: `infonomic-input infonomic-input-filled infonomic-input-primary infonomic-text-area infonomic-text-area-filled`. The fill, border and intent colours come from the Input classes; a host loading stylesheets one by one needs `css/input.css` as well as `css/text-area.css`.',
      composes: [{ component: 'Input', part: 'root' }],
      plainClass: 'infonomic-text-area',
      moduleClass: 'text-area',
      modifiers: {
        variant: {
          outlined: 'infonomic-text-area-outlined',
          filled: 'infonomic-text-area-filled',
          underlined: 'infonomic-text-area-underlined',
        },
      },
    },
  },
} as const satisfies ComponentContract
