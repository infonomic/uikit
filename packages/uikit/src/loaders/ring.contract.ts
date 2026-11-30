import type { ComponentContract } from '../components/@types/contract.js'

export const loaderRingContract = {
  name: 'LoaderRing',
  module: 'loaders/ring.module.css',
  parts: {
    root: {
      plainClass: 'infonomic-loader-ring',
      moduleClass: 'loader-ring',
      themingVariables: ['--loader-ring-size', '--loader-ring-color'],
    },
    arc: {
      plainClass: 'infonomic-loader-ring-arc',
      moduleClass: 'loader-ring-arc',
    },
  },
} as const satisfies ComponentContract
