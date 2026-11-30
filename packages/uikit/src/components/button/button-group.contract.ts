import type { ComponentContract } from '../@types/contract.js'

export const buttonGroupContract = {
  name: 'ButtonGroup',
  module: 'components/button/button-group.module.css',
  parts: {
    root: {
      plainClass: 'infonomic-button-group',
      moduleClass: 'button-group',
    },
  },
} as const satisfies ComponentContract
