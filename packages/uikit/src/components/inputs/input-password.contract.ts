import type { ComponentContract } from '../@types/contract.js'

export const inputPasswordContract = {
  name: 'InputPassword',
  module: 'components/inputs/input-password.module.css',
  parts: {
    toggle: {
      plainClass: 'infonomic-input-password-toggle',
      moduleClass: 'toggle',
    },
  },
} as const satisfies ComponentContract
