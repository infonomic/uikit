import type { ComponentContract } from '../@types/contract.js'

export const containerContract = {
  name: 'Container',
  module: 'components/container/container.module.css',
  parts: {
    root: {
      plainClass: 'infonomic-container',
      moduleClass: 'container',
    },
  },
} as const satisfies ComponentContract
