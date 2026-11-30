import type { ComponentContract } from '../components/@types/contract.js'

export const loaderEllipsisContract = {
  name: 'LoaderEllipsis',
  module: 'loaders/ellipses.module.css',
  parts: {
    root: {
      plainClass: 'infonomic-loader-ellipsis',
      moduleClass: 'loader-ellipsis',
      themingVariables: ['--loader-ellipsis-size', '--loader-ellipsis-color'],
    },
    dot: {
      plainClass: 'infonomic-loader-ellipsis-dot',
      moduleClass: 'loader-ellipsis-dot',
    },
  },
} as const satisfies ComponentContract
