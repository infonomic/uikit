import type { ComponentContract } from '../@types/contract.js'

export const buttonGroupContract = {
  name: 'ButtonGroup',
  module: 'components/button/button-group.module.css',
  parts: {
    root: {
      description:
        'Joins the buttons inside it into one run. Base UI `ToggleGroup`. The items are Buttons.',
      plainClass: 'infonomic-button-group',
      moduleClass: 'button-group',
    },
  },
} as const satisfies ComponentContract
