import type { ComponentContract } from '../@types/contract.js'

export const inputAdornmentContract = {
  name: 'InputAdornment',
  module: 'components/inputs/input-adornment.module.css',
  parts: {
    root: {
      plainClass: 'infonomic-input-adornment',
      moduleClass: 'adornment',
      modifiers: {
        position: {
          start: 'infonomic-input-adornment-start',
          end: 'infonomic-input-adornment-end',
        },
      },
    },
  },
} as const satisfies ComponentContract
