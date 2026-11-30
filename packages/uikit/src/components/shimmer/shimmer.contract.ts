import type { ComponentContract } from '../@types/contract.js'

export const shimmerContract = {
  name: 'Shimmer',
  module: 'components/shimmer/shimmer.module.css',
  parts: {
    root: {
      plainClass: 'infonomic-shimmer',
      moduleClass: 'shimmer',
      modifiers: {
        shape: {
          rectangular: 'infonomic-shimmer-rectangular',
          text: 'infonomic-shimmer-text',
          circular: 'infonomic-shimmer-circular',
        },
      },
    },
    container: {
      plainClass: 'infonomic-shimmer-container',
      moduleClass: 'shimmerContainer',
    },
  },
} as const satisfies ComponentContract
